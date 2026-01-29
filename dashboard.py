# Run this with: streamlit run dashboard.py

import streamlit as st
import pandas as pd
import os
import plotly.express as px
from PIL import Image
import datetime
import numpy as np 
from streamlit_option_menu import option_menu
from sklearn.ensemble import IsolationForest
from prophet import Prophet
from plotly import graph_objs as go
import time 

# --- CONFIGURATION CONSTANTS (DARK THEME FOCUS) ---
PRIMARY_COLOR = "#3B82F6" 
DANGER_COLOR = "#EF4444" 
SUCCESS_COLOR = "#22C55E"
BG_COLOR = "#0F172A"
CARD_BG_COLOR = "#1E293B"
TEXT_COLOR = "#F8FAFC"
PLOTLY_TEMPLATE = "plotly_dark" 

# Define a standard Plotly config for responsiveness and mode bar visibility
PLOTLY_CONFIG = {
    'displayModeBar': True,
    'responsive': True,
}

# --- PAGE CONFIGURATION ---
st.set_page_config(
    page_title="IntelliWaste Surveillance Dashboard",
    layout="wide",
    page_icon="🗑️",
    initial_sidebar_state="expanded"
)

# --- GLOBAL LOADING ANIMATION ---
@st.cache_resource
def load_app():
    with st.spinner("Initializing IntelliWaste System..."):
        time.sleep(0.5)
        st.success("System Ready.")
load_app()

# --- STYLING (Improved Typography and Alignment) ---
def apply_custom_styles(alerts_active):
    alert_style = ""
    if alerts_active:
        alert_style = f"""
        .sticky-alert {{
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            padding: 15px;
            background-color: {DANGER_COLOR};
            color: white;
            text-align: center;
            font-size: 1.2rem;
            font-weight: bold;
            z-index: 1000;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
            animation: fadeInDown 0.5s;
        }}
        @keyframes fadeInDown {{
            0% {{ opacity: 0; transform: translateY(-50px); }}
            100% {{ opacity: 1; transform: translateY(0); }}
        }}
        """

    st.markdown(f"""
    <style>
        /* Typography: Use a modern sans-serif stack, slightly adjust sizing */
        body {{ font-family: 'Roboto', 'Segoe UI', Arial, sans-serif; }}
        h1, h2, h3, h4, h5, h6 {{ margin-top: 1rem; margin-bottom: 0.5rem; color: {PRIMARY_COLOR}; font-weight: 700; }}
        
        /* Sidebar Styling */
        [data-testid="stSidebar"] {{ 
            background-color: {BG_COLOR}; 
            color: {TEXT_COLOR}; 
            border-right: 2px solid {PRIMARY_COLOR};
        }}
        [data-testid="stSidebar"] h2, [data-testid="stSidebar"] h3, [data-testid="stSidebar"] label, [data-testid="stSidebar"] .st-emotion-cache-h5rg8 {{ 
            color: {TEXT_COLOR}; 
            font-weight: 700;
        }}
        
        /* Main Container/Block Styling */
        .st-emotion-cache-1r4qj8v, .st-emotion-cache-0 {{ 
            border: 1px solid {CARD_BG_COLOR}; 
            border-radius: 12px; 
            padding: 20px; 
            box-shadow: 0 4px 15px rgba(0,0,0,0.3); 
            background-color: {CARD_BG_COLOR};
            color: {TEXT_COLOR};
        }}
        
        /* Dataframe/Data_editor Text Visibility */
        .stDataFrame, .stDataEditor {{
            color: {TEXT_COLOR} !important;
            background-color: {CARD_BG_COLOR} !important;
        }}
        .stDataFrame thead th span, .stDataEditor thead th span {{ 
            color: {TEXT_COLOR} !important; 
        }}
        .stDataFrame thead th, .stDataEditor thead th {{
            background-color: #334155 !important;
            border-bottom: 2px solid {PRIMARY_COLOR} !important;
        }}
        
        /* Metric Card Styling */
        .stMetric {{ 
            border-left: 6px solid {PRIMARY_COLOR}; 
            padding: 15px; 
            border-radius: 8px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            background-color: #152033;
            color: {TEXT_COLOR};
            transition: all 0.3s ease-in-out;
        }}
        
        /* Button Styling */
        .stButton > button {{ 
            background-color: {PRIMARY_COLOR}; 
            color: white; 
        }}
        
        /* Sticky Alert CSS */
        {alert_style}
        
    </style>
    """, unsafe_allow_html=True)

# --- SESSION STATE INITIALIZATION ---
if 'verification_status' not in st.session_state:
    st.session_state.verification_status = {}
# UPDATED: Alert log definition
if 'alert_log' not in st.session_state:
    st.session_state.alert_log = pd.DataFrame(columns=['Time', 'Action', 'Type'])
if 'user_roles' not in st.session_state:
    st.session_state.user_roles = {'Admin': 'System Administrator', 'Viewer': 'General Viewer'}


# --- DATA LOADING ---
@st.cache_data(ttl=10)
def load_data():
    source_name = "detections.csv"
    if not os.path.exists(source_name):
        return None, f"**Data file not found:** `{source_name}`. Please run `main.py` first to generate detection data."
    try:
        df = pd.read_csv(source_name)
        if df.empty: return None, f"**Data file is empty:** `{source_name}`. Run `main.py` again on a video with detectable actions."
        df['time_seconds'] = pd.to_numeric(df['time_seconds'])
        df['timestamp'] = pd.to_timedelta(df['time_seconds'], unit='s')
        if 'absolute_time' not in df.columns:
            df['absolute_time'] = datetime.datetime.now() - df['timestamp'].max() + df['timestamp']
        else:
            df['absolute_time'] = pd.to_datetime(df['absolute_time'])
            
        df['hour_group'] = df['absolute_time'].dt.floor('h') 
        df['day_name'] = df['absolute_time'].dt.day_name()
        
        # --- DATA SIMULATION ---
        np.random.seed(42)
        df['confidence'] = 0.5 + 0.49 * np.random.rand(len(df))
        
        # Simulated Generic Sources
        zones = ['Source 1', 'Source 2', 'Source 3']
        # The column name used throughout the app is 'camera_id'
        df['camera_id'] = np.random.choice(zones, size=len(df), p=[0.5, 0.3, 0.2])
        
        return df, None
    except Exception as e: return None, f"**Error loading data:** {str(e)}"

# --- SIDEBAR ---
st.sidebar.title("🗑️ Waste Surveillance")
st.sidebar.markdown("---")

# Load data and check for errors
df, error_msg = load_data()
if error_msg:
    st.error(error_msg)
    st.stop()

# --- ALERT STATUS CHECK & LOGGING (Simulated) ---
last_hour = df['absolute_time'] > (datetime.datetime.now() - datetime.timedelta(hours=1))
alerts_last_hour = df[last_hour & (df['action'] == "Dumping Detected")].shape[0]

# --- SIMULATED ALERT LOGGING ---
if alerts_last_hour > 0 and len(st.session_state.alert_log) < alerts_last_hour:
    latest_alert_event = df[df['action'] == "Dumping Detected"].sort_values('absolute_time', ascending=False).iloc[0]
    
    new_entry_list = [
        {
            'Time': latest_alert_event['absolute_time'],
            'Action': latest_alert_event['action'],
            'Type': np.random.choice(['Email Sent', 'SMS Failed', 'System Triggered'])
        }
    ]
    new_df = pd.DataFrame(new_entry_list)
    
    # FIX: Use sort=False to prevent FutureWarning
    st.session_state.alert_log = pd.concat(
        [st.session_state.alert_log, new_df], 
        ignore_index=True, 
        axis=0,
        sort=False 
    )
    
    # Prune old logs 
    if len(st.session_state.alert_log) > 100:
        st.session_state.alert_log = st.session_state.alert_log.tail(100).reset_index(drop=True)


# --- APPLY STYLES WITH REAL-TIME ALERT STATUS ---
apply_custom_styles(alerts_last_hour > 0)

# --- STICKY ALERT POPUP (HTML simulation) ---
if alerts_last_hour > 0:
    st.markdown(f'<div class="sticky-alert">🚨 CRITICAL ALERT! {alerts_last_hour} DUMPING EVENTS DETECTED IN THE LAST HOUR! 🚨</div>', unsafe_allow_html=True)

# --- SIDEBAR CONTENT ---
with st.sidebar:
    with st.expander("ℹ️ How to Use"):
        st.write("1. **Run `main.py`** to process your video.\n2. **View results here.**\n3. Press **'Refresh Data'** if you re-run `main.py`.")

    if st.button("🔄 Refresh Data"):
        st.cache_data.clear()
        st.rerun()
    
    # NEW FEATURE: Real-time clock and latency
    st.markdown("---")
    st.header("System Status")
    latest_event_time = df['absolute_time'].max()
    latency = datetime.datetime.now() - latest_event_time
    
    # Vertical alignment for system status
    st.metric("System Clock", datetime.datetime.now().strftime('%H:%M:%S'))
    st.metric("Data Latency", f"{latency.total_seconds():.1f}s ago")


    st.markdown("---")
    st.header("Live Status")
    if alerts_last_hour > 0:
        st.metric("🚨 Alerts (Last Hour)", f"{alerts_last_hour}")
    else:
        st.success("✅ System Normal")
    st.markdown(f"*{df.shape[0]} total events loaded.*")

    st.markdown("---")
    st.header("Filter Controls")
    
    action_filter = st.multiselect("Filter by Action", options=df['action'].unique(), default=df['action'].unique())
    time_range_seconds = df['timestamp'].max().total_seconds()
    time_slider = st.slider("Time Range (seconds)", 0.0, time_range_seconds, (0.0, time_range_seconds))

# --- FILTERED DATA ---
filtered_df = df[
    (df['timestamp'].dt.total_seconds() >= time_slider[0]) &
    (df['timestamp'].dt.total_seconds() <= time_slider[1]) &
    (df['action'].isin(action_filter))
]

if filtered_df.empty:
    st.warning("No data matches the current filter settings.")
    st.stop()

with st.sidebar:
    st.markdown("---")
    st.header("Automated Reporting")
    def generate_report(df):
        report_text = f"""# Waste Dumping Surveillance Report\n**Generated on:** {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n---\n\n## Summary\n- **Total Events Analyzed:** {len(df)}\n- **Unauthorized Disposal Events:** {len(df[df['action'] == 'Dumping Detected'])}\n- **Valid Activity Events:** {len(df[df['action'] == 'Normal Action'])}\n- **Analysis Duration:** {(df['timestamp'].max() - df['timestamp'].min()).total_seconds() / 60:.2f} minutes\n\n---\n\n## Key Insights\nThe data shows **{len(df[df['action'] == 'Dumping Detected'])}** instances of unauthorized disposal, which is **{(len(df[df['action'] == 'Dumping Detected']) / len(df) * 100 if len(df) > 0 else 0):.1f}%** of all events."""
        return report_text
    st.download_button("📥 Download Report", generate_report(filtered_df), f"report_{datetime.datetime.now().strftime('%Y%m%d')}.md", "text/markdown")

# --- SPARKLINE FUNCTION ---
def generate_sparkline(data_series, color, name):
    fig = go.Figure(data=[
        go.Scatter(
            y=data_series,
            mode='lines',
            line=dict(width=2, color=color),
            name=name
        )
    ])
    fig.update_layout(
        autosize=True,
        margin=dict(l=0, r=0, t=0, b=0),
        height=50,
        plot_bgcolor='rgba(0,0,0,0)',
        paper_bgcolor='rgba(0,0,0,0)',
        xaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
        yaxis=dict(showgrid=False, zeroline=False, showticklabels=False),
        hovermode=False
    )
    return fig

# --- MAIN PAGE LAYOUT ---
st.title("Real-Time Dumping Detection Dashboard")
selected = option_menu(
    menu_title=None,
    options=["Dashboard", "Timeline", "Analytics", "Anomalies", "Forecasting", "Event Log", "Evidence", "Video", "Alerts", "Compliance"], 
    icons=["bi-grid-1x2", "bi-graph-up", "bi-pie-chart", "bi-search", "bi-clock-history", "bi-card-list", "bi-camera", "bi-play-btn", "bi-bell", "bi-check2-square"], 
    menu_icon="cast", default_index=0, orientation="horizontal",
    styles={
        "container": {"padding": "0!important", "background-color": "transparent"},
        "icon": {"color": PRIMARY_COLOR, "font-size": "20px"}, "nav-link": {"font-size": "16px", "text-align": "center", "margin":"0px", "--hover-color": "#2a3749"}, 
        "nav-link-selected": {"background-color": PRIMARY_COLOR},
    }
)

st.header(f"🌐 {selected} Overview")
st.markdown(f"<hr style='margin-top: -10px; border-top: 3px solid {PRIMARY_COLOR};'>", unsafe_allow_html=True) 

# --- PAGE CONTENT ---
if selected == "Dashboard":
    st.subheader("Key Performance Indicators & Trends")
    cols = st.columns(4) 

    hourly_counts = filtered_df.groupby('hour_group').size().reset_index(name='Total')
    hourly_dumping = filtered_df[filtered_df['action'] == "Dumping Detected"].groupby('hour_group').size().reset_index(name='Dumping')
    
    # 1. Total Events KPI
    with cols[0]:
        st.metric("Total Events", f"{len(filtered_df)}")
        if not hourly_counts.empty:
            fig = generate_sparkline(hourly_counts['Total'], PRIMARY_COLOR, "Total Trend")
            st.plotly_chart(fig, config={'displayModeBar': False, 'responsive': True})

    # 2. Dumping Events KPI
    with cols[1]:
        dumping_count = len(filtered_df[filtered_df['action'] == "Dumping Detected"])
        st.metric("🚨 Dumping Events", f"{dumping_count}")
        if not hourly_dumping.empty:
            fig = generate_sparkline(hourly_dumping['Dumping'], DANGER_COLOR, "Dumping Trend")
            st.plotly_chart(fig, config={'displayModeBar': False, 'responsive': True})

    # 3. Normal Events KPI
    with cols[2]:
        normal_count = len(filtered_df[filtered_df['action'] == "Normal Action"])
        st.metric("✅ Normal Events", f"{normal_count}")
        if not hourly_counts.empty:
            fig = generate_sparkline(hourly_counts['Total'], SUCCESS_COLOR, "Normal Trend")
            st.plotly_chart(fig, config={'displayModeBar': False, 'responsive': True})

    # 4. No Pose Detected KPI
    with cols[3]:
        no_pose_count = len(filtered_df[filtered_df['action'] == "No Pose Detected"])
        st.metric("❓ No Pose Detected", f"{no_pose_count}")
        st.empty() 

    st.subheader("Event Timeline Overview")
    with st.container(border=True):
        fig = px.scatter(
            filtered_df, 
            x='absolute_time', 
            y='action', 
            color='action', 
            title="Detected Actions Over Time", 
            color_discrete_map={"Dumping Detected": DANGER_COLOR, "Normal Action": SUCCESS_COLOR, "No Pose Detected": "#6B7280"}, 
            template=PLOTLY_TEMPLATE
        )
        st.plotly_chart(fig, config=PLOTLY_CONFIG)

if selected == "Timeline":
    st.subheader("Interactive Action Timeline")
    with st.container(border=True):
        # Area chart for density over time
        hourly_timeline = filtered_df.groupby('hour_group')['action'].value_counts().unstack(fill_value=0).reset_index()
        
        area_fig = px.area(
            hourly_timeline, 
            x='hour_group', 
            y=hourly_timeline.columns[1:], 
            title='Hourly Event Density (Stacked Area Chart)',
            color_discrete_map={"Dumping Detected": DANGER_COLOR, "Normal Action": SUCCESS_COLOR, "No Pose Detected": "#6B7280"},
            template=PLOTLY_TEMPLATE
        )
        area_fig.update_layout(xaxis_title="Time (Hourly Aggregation)", yaxis_title="Number of Events")
        st.plotly_chart(area_fig, config=PLOTLY_CONFIG)
        
        # Original line chart
        line_fig = px.line(
            filtered_df, 
            x='absolute_time', 
            y='action', 
            title="Sequence of Detected Actions (Raw Events)", 
            markers=True, 
            color='action', 
            color_discrete_map={"Dumping Detected": DANGER_COLOR, "Normal Action": SUCCESS_COLOR, "No Pose Detected": "#6B7280"}, 
            template=PLOTLY_TEMPLATE
        )
        st.plotly_chart(line_fig, config=PLOTLY_CONFIG)

if selected == "Analytics":
    st.subheader("Deeper Insights into Action Data")
    
    # --- Row 1: Distribution (Sunburst Chart) ---
    col1 = st.columns(1)[0] 
    
    sunburst_df = filtered_df.copy()
    
    with col1:
        with st.container(border=True):
            st.markdown("##### Hierarchical Event Breakdown (Day & Action)")
            sunburst_fig = px.sunburst(
                sunburst_df, 
                path=['day_name', 'action'], 
                title='Event Distribution by Day and Action Type',
                color='action',
                color_discrete_map={"Dumping Detected": DANGER_COLOR, "Normal Action": SUCCESS_COLOR, "No Pose Detected": "#6B7280", "root": "#334155"},
                template=PLOTLY_TEMPLATE
            )
            st.plotly_chart(sunburst_fig, config=PLOTLY_CONFIG)
            
    # --- Row 2: Duration, Day Bar Chart, and Heatmap (Side-by-Side) ---
    st.markdown("---")
    st.subheader("Dumping Duration and Hotspot Analysis")
    
    # FIX: Revert to two columns for the duration/heatmap, using 1:2 ratio to give the heatmap more space
    col3, col4 = st.columns([1, 2])
    
    with col3:
        with st.container(border=True):
            st.markdown("##### Average Dumping Duration")
            dumping_only_df = filtered_df[filtered_df['action'] == "Dumping Detected"].copy()
            
            if len(dumping_only_df) > 1:
                dumping_only_df['time_diff'] = dumping_only_df['time_seconds'].diff().fillna(0)
                average_duration = dumping_only_df['time_diff'].mean()
                max_duration = dumping_only_df['time_diff'].max()
                
                # Metrics side-by-side
                col_m1, col_m2 = st.columns(2)
                with col_m1:
                    st.metric("Avg. Event Length", f"{average_duration:.2f} seconds")
                with col_m2:
                    st.metric("Longest Incident", f"{max_duration:.2f} seconds")
                
                # Day Bar Chart below the metrics, still within col3's border
                daily_dumping_counts = dumping_only_df.groupby('day_name').size().reset_index(name='count')
                daily_dumping_counts['day_name'] = pd.Categorical(daily_dumping_counts['day_name'], categories=["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], ordered=True)
                daily_dumping_counts = daily_dumping_counts.sort_values('day_name')
                
                day_bar_fig = px.bar(
                    daily_dumping_counts, 
                    x='day_name', 
                    y='count', 
                    title="Dumping Events by Day",
                    color_discrete_sequence=[DANGER_COLOR],
                    template=PLOTLY_TEMPLATE
                )
                day_bar_fig.update_layout(xaxis_title="", yaxis_title="Count", height=300)
                st.plotly_chart(day_bar_fig, config=PLOTLY_CONFIG)
                
            else:
                st.info("Insufficient data for duration analysis.")

    with col4:
        with st.container(border=True):
            st.markdown("##### Activity Heatmap")
            heatmap_df = filtered_df[filtered_df['action'] == "Dumping Detected"].copy()
            if not heatmap_df.empty:
                heatmap_df['hour'] = heatmap_df['absolute_time'].dt.hour
                heatmap_df['day_of_week'] = heatmap_df['absolute_time'].dt.day_name()
                activity_counts = heatmap_df.groupby(['day_of_week', 'hour']).size().reset_index(name='counts')
                pivot_table = activity_counts.pivot(index='day_of_week', columns='hour', values='counts').fillna(0)
                days_order = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
                pivot_table = pivot_table.reindex(days_order)
                if not pivot_table.empty and pivot_table.shape[1] > 0:
                    hours = list(pivot_table.columns.astype(int))
                    if len(hours) > 0:
                        heatmap_fig = px.imshow(
                            pivot_table, 
                            labels=dict(x="Hour of Day", y="Day of Week", color="Event Count"), 
                            x=hours, 
                            y=days_order, 
                            title="Dumping Event Hotspots by Time and Day", 
                            color_continuous_scale="Reds"
                        )
                        st.plotly_chart(heatmap_fig, config=PLOTLY_CONFIG)
                    else:
                        st.info("No valid hours data to create a heatmap.")
                else:
                    st.info("No valid data to create a heatmap for 'Dumping Detected' events.")
            else:
                st.info("No 'Dumping Detected' events in the filtered data to create a heatmap.")

if selected == "Map View":
    st.info("Geospatial analysis is unavailable as location coordinates (latitude/longitude) have been removed or are missing from the data source.")


if selected == "Anomalies":
    st.subheader("Anomaly Detection with Machine Learning 🤖")
    st.markdown("This section uses AI to identify events that are statistical outliers based on their timing, which could indicate unusual activity.")
    model_df = filtered_df[['time_seconds', 'absolute_time', 'action', 'camera_id']].copy() 
    
    with st.status("Training Isolation Forest Model...", expanded=True) as status_box: 
        if len(model_df) > 10:
            time.sleep(0.5)
            model = IsolationForest(contamination='auto', random_state=42)
            predictions = model.fit_predict(model_df[['time_seconds']])
            model_df['anomaly'] = predictions
            anomalies_df = model_df[model_df['anomaly'] == -1]
            status_box.update(label=f"Analysis Complete: Found {len(anomalies_df)} Anomalies", state="complete", expanded=False)
            
            col_anom1, col_anom2 = st.columns(2)
            
            with col_anom1:
                with st.container(border=True):
                    st.write(f"Found **{len(anomalies_df)}** potential anomalies.")
                    fig = px.scatter(
                        model_df, 
                        x='absolute_time', 
                        y='action', 
                        color='anomaly', 
                        color_continuous_scale=[DANGER_COLOR, SUCCESS_COLOR], 
                        title='Event Timeline with Anomalies Highlighted (Red)', 
                        template=PLOTLY_TEMPLATE
                    )
                    st.plotly_chart(fig, config=PLOTLY_CONFIG)
            
            # Anomalies by Source Breakdown
            with col_anom2:
                with st.container(border=True):
                    st.markdown("##### Anomalies Breakdown by Source") 
                    if not anomalies_df.empty:
                        anom_counts = anomalies_df['camera_id'].value_counts().reset_index()
                        anom_counts.columns = ['Camera_ID', 'count']
                        anom_bar_fig = px.bar(
                            anom_counts, 
                            x='Camera_ID', 
                            y='count', 
                            title="Anomalous Events by Source",
                            color_discrete_sequence=[DANGER_COLOR],
                            template=PLOTLY_TEMPLATE
                        )
                        anom_bar_fig.update_layout(xaxis_title="Camera ID", yaxis_title="Anomaly Count")
                        st.plotly_chart(anom_bar_fig, config=PLOTLY_CONFIG)
                    else:
                        st.info("No anomalies detected to plot breakdown.")

            
            if not anomalies_df.empty:
                st.write("Details of Anomalous Events:")
                st.dataframe(anomalies_df[['absolute_time', 'action', 'camera_id']], width='stretch')
        else:
            status_box.update(label="Anomaly Detection Skipped", state="warning", expanded=False)
            st.warning("Not enough data (Min 10 events) to perform anomaly detection.")

if selected == "Forecasting":
    st.subheader("Predictive Forecasting of Dumping Events 🔮")
    st.markdown("Using time-series analysis (`Prophet`) to predict future trends in dumping activity.")
    with st.container(border=True):
        dumping_events = filtered_df[filtered_df['action'] == "Dumping Detected"][['absolute_time']]
        dumping_events = dumping_events.rename(columns={'absolute_time': 'ds'})
        
        dumping_events['ds'] = dumping_events['ds'].dt.round('h')
        prophet_df = dumping_events.groupby('ds').size().reset_index(name='y')

        if len(prophet_df) > 10:
            with st.status("Training model and generating forecast...", expanded=True) as status_forecast: 
                time.sleep(0.5)
                m = Prophet()
                m.fit(prophet_df)
                
                future = m.make_future_dataframe(periods=24, freq='h')
                forecast = m.predict(future)
                status_forecast.update(label="Forecast Complete (Next 24 Hours)", state="complete", expanded=False)

                st.write("Forecasted Dumping Activity (Next 24 Hours)")
                fig = go.Figure()
                fig.add_trace(go.Scatter(x=forecast['ds'], y=forecast['yhat'], mode='lines', name='Prediction', line=dict(color=PRIMARY_COLOR, width=3)))
                fig.add_trace(go.Scatter(x=forecast['ds'], y=forecast['yhat_upper'], fill='tonexty', mode='none', name='Upper Bound', fillcolor='rgba(59,130,246,0.1)'))
                fig.add_trace(go.Scatter(x=forecast['ds'], y=forecast['yhat_lower'], fill='tonexty', mode='none', name='Lower Bound', fillcolor='rgba(59,130,246,0.1)'))
                fig.add_trace(go.Scatter(x=prophet_df['ds'], y=prophet_df['y'], mode='markers', name='Actual Events', marker=dict(color=DANGER_COLOR, size=8)))
                fig.layout.update(title_text='Hourly Dumping Event Forecast', xaxis_title='Date', yaxis_title='Number of Events', template=PLOTLY_TEMPLATE)
                
                st.plotly_chart(fig, config=PLOTLY_CONFIG)
        else:
            st.warning("Not enough historical data to generate a reliable forecast. Please select a larger time range.")

if selected == "Event Log":
    st.subheader("Event Log & Verification ✅")
    st.markdown("Review and verify the events detected by the system. Your feedback is crucial for model improvement.")
    
    log_df = filtered_df.copy()
    log_df['status'] = log_df.index.map(st.session_state.verification_status).fillna("Unverified")

    # --- Model Performance Metrics ---
    verification_metrics = log_df[log_df['status'] != 'Unverified']
    verified_dumping = verification_metrics[verification_metrics['action'] == 'Dumping Detected']
    
    TP = len(verified_dumping[verified_dumping['status'] == '✅ Confirmed Dumping'])
    FP = len(verification_metrics[verification_metrics['status'] == '❌ False Positive'])
    P = len(verified_dumping) 
    
    precision = TP / P if P > 0 else 0
    
    st.markdown("##### Model Verification Summary")
    col_v1, col_v2, col_v3 = st.columns(3)
    col_v1.metric("Confirmed True Positives (TP)", f"{TP}")
    col_v2.metric("Confirmed False Positives (FP)", f"{FP}")
    col_v3.metric("Review Precision (TP/P)", f"{precision:.2%}", delta=f"{(1-precision):.2%} Error Rate", delta_color="inverse")
    st.markdown("---")

    edited_df = st.data_editor(
        # UPDATED: Removed 'camera_id' (now 'source_id') from display columns
        log_df[['frame', 'absolute_time', 'action', 'status']],
        column_config={
            "status": st.column_config.SelectboxColumn("Verification Status", help="Verify the detected action.", width="medium", options=["Unverified", "✅ Confirmed Dumping", "❌ False Positive"], required=True),
            "absolute_time": st.column_config.DatetimeColumn("Event Time", format="YYYY-MM-DD HH:MM:SS"),
        },
        hide_index=True,
        width='stretch'
    )
    for index, row in edited_df.iterrows():
        st.session_state.verification_status[index] = row['status']

    col1, col2 = st.columns([1, 4])
    with col1:
        if st.button("Save Feedback"):
            st.toast("Feedback saved in session!", icon='💾')
            st.snow() 
    with col2:
        verified_data_df = edited_df[edited_df['status'] != 'Unverified']
        
        # Data Export Filter: Export Confirmed Dumping Only
        confirmed_dumping_df = verified_data_df[verified_data_df['status'] == '✅ Confirmed Dumping']
        
        if not confirmed_dumping_df.empty:
            st.download_button(
                label=f"📥 Download {len(confirmed_dumping_df)} Confirmed Dumping Events",
                data=confirmed_dumping_df.to_csv(index=False).encode('utf-8'),
                file_name='confirmed_dumping_evidence.csv',
                mime='text/csv',
            )
        else:
            st.info("No confirmed dumping events to export.")

if selected == "Evidence":
    st.subheader("Visual Evidence of Unauthorized Disposals")
    st.markdown("Review snapshots captured during high-confidence dumping events.")
    snapshots_dir = "snapshots"
    if os.path.exists(snapshots_dir):
        dumping_frames = filtered_df[(filtered_df['action'] == "Dumping Detected")].copy()
        
        if not dumping_frames.empty:
            snapshot_files = [f for f in os.listdir(snapshots_dir) if f.endswith('.jpg')]
            snapshot_files.sort(key=lambda x: int(x.split('_')[1].split('.')[0]))
            
            relevant_files = []
            for f in snapshot_files:
                try:
                    frame_num = int(f.split('_')[1].split('.')[0])
                    if frame_num in dumping_frames['frame'].values:
                        relevant_files.append(f)
                except:
                    continue
            
            if relevant_files:
                st.info(f"Showing {len(relevant_files)} evidence files from filtered data.")
                num_cols = st.slider("Grid columns", 1, 6, 3)
                cols = st.columns(num_cols)
                for idx, snapshot_file in enumerate(relevant_files):
                    frame_num = int(snapshot_file.split('_')[1].split('.')[0])
                    snapshot_path = os.path.join(snapshots_dir, snapshot_file)
                    try:
                        with cols[idx % num_cols]:
                            # Caption now only uses frame number
                            caption_text = f"Frame: {frame_num}"
                            st.image(Image.open(snapshot_path), caption=caption_text, width='stretch')
                    except Exception as e:
                        st.warning(f"Could not load image {snapshot_path}: {str(e)}")
            else:
                st.info("No snapshot images found in the snapshots directory matching the current filters.")
        else:
            st.info("No 'Dumping Detected' events found in the filtered data.")
    else:
        st.warning(f"Snapshots directory `{snapshots_dir}` not found. Ensure `main.py` is configured to save snapshots and has been run.")

if selected == "Video":
    st.subheader("Processed Video Playback")
    with st.container(border=True):
        video_path = "output_with_alerts.mp4"
        if os.path.exists(video_path):
            try:
                with st.status("Loading video file...", expanded=False):
                    file_size_bytes = os.path.getsize(video_path)
                    st.write(f"File size: {file_size_bytes / (1024*1024):.2f} MB")
                    with open(video_path, 'rb') as video_file:
                        video_bytes = video_file.read()
                    
                st.video(video_bytes, format="video/mp4", start_time=0, width='stretch')
            except Exception as e:
                st.error(f"Failed to load video `{video_path}`: {str(e)}. Ensure the video file is valid.")
        else:
            st.error(f"Processed video `{video_path}` not found. Please run `main.py` to generate the video.")

if selected == "Alerts":
    st.subheader("Notification Configuration & Audit 🔔")
    st.markdown("Manage real-time notification channels and review historical alert triggers.")
    
    col_email, col_sms = st.columns(2)
    
    with col_email:
        with st.container(border=True):
            st.markdown("##### Email Alerts")
            email_enabled = st.toggle("Enable Email Notifications")
            if email_enabled:
                st.text_input("Recipient Email Address", "security@yourcompany.com")
                st.text_input("SMTP Server", "smtp.example.com")
                st.text_input("SMTP Port", "587")
                st.text_input("SMTP Password", type="password")
                st.info("Requires secure SMTP setup in the backend script.")
    
    with col_sms:
        with st.container(border=True):
            st.markdown("##### SMS Alerts (via Twilio/API)")
            sms_enabled = st.toggle("Enable SMS Notifications")
            if sms_enabled:
                st.text_input("Recipient Phone Number", "+911234567890")
                st.text_input("Twilio Account SID", type="password")
                st.text_input("Twilio Auth Token", type="password")
                st.info("Requires Twilio or similar API credentials.")
                
    st.markdown("---")
    if st.button("Save Alert Settings"):
        st.toast("Alert settings saved successfully! (Demo: settings are not persisted).", icon='✅')

    # Notification History
    st.subheader("Notification History Log")
    with st.container(border=True):
        if not st.session_state.alert_log.empty:
            # Displaying columns defined in session state (Time, Action, Type)
            st.dataframe(st.session_state.alert_log.sort_values('Time', ascending=False), width='stretch')
        else:
            st.info("No notifications have been triggered recently.")

if selected == "Compliance":
    st.subheader("Operational Compliance and SLA Monitoring 📊")
    st.markdown("Monitor key operational targets related to unauthorized disposal events.")
    
    # --- Define Target Metrics (Simulated) ---
    TARGET_DAILY_DUMPING = 5
    TARGET_DAILY_COMPLIANCE = 0.90 
    
    # --- Calculate Current Metrics ---
    daily_events = df['absolute_time'].dt.date.value_counts().reset_index()
    daily_events.columns = ['Date', 'Total Events']
    
    daily_dumping = df[df['action'] == 'Dumping Detected'].groupby(df['absolute_time'].dt.date).size().reset_index(name='Dumping Events')
    daily_dumping.columns = ['Date', 'Dumping Events']
    
    compliance_data = pd.merge(daily_events, daily_dumping, on='Date', how='left').fillna(0)
    compliance_data['Dumping Rate'] = compliance_data['Dumping Events'] / compliance_data['Total Events']
    compliance_data['Compliance Score'] = 1 - compliance_data['Dumping Rate']
    
    # Get the latest compliance score
    latest_date = compliance_data['Date'].max()
    latest_row = compliance_data[compliance_data['Date'] == latest_date].iloc[0]
    
    col_c1, col_c2, col_c3 = st.columns(3)
    
    with col_c1:
        st.metric(
            "Target Event Count (Daily)", 
            f"{latest_row['Dumping Events']} / {TARGET_DAILY_DUMPING}",
            delta=f"{(latest_row['Dumping Events'] - TARGET_DAILY_DUMPING)} over target" if latest_row['Dumping Events'] > TARGET_DAILY_DUMPING else f"{(latest_row['Dumping Events'] - TARGET_DAILY_DUMPING)} under target",
            delta_color="inverse"
        )
    with col_c2:
        st.metric(
            "Daily Compliance Rate",
            f"{latest_row['Compliance Score']:.1%}",
            delta=f"{(latest_row['Compliance Score'] - TARGET_DAILY_COMPLIANCE):.1%}",
            delta_color="normal" if latest_row['Compliance Score'] >= TARGET_DAILY_COMPLIANCE else "inverse"
        )
    with col_c3:
        # Replaced Non-Compliant Zones with a general metric
        st.metric(
            "Average Dumping Rate",
            f"{compliance_data['Dumping Rate'].mean():.1%}"
        )
        
    st.markdown("---")
    
    with st.container(border=True):
        st.markdown("##### Historical Compliance Trend")
        
        # Plotting compliance rate vs target
        compliance_fig = go.Figure()
        compliance_fig.add_trace(go.Scatter(
            x=compliance_data['Date'], 
            y=compliance_data['Compliance Score'], 
            mode='lines+markers', 
            name='Daily Compliance Score', 
            line=dict(color=PRIMARY_COLOR)
        ))
        compliance_fig.add_trace(go.Scatter(
            x=compliance_data['Date'], 
            y=[TARGET_DAILY_COMPLIANCE] * len(compliance_data), 
            mode='lines', 
            name='Target (90%)', 
            line=dict(color='orange', dash='dash')
        ))
        
        compliance_fig.update_layout(
            title="Daily Dumping Compliance Score vs. Target",
            yaxis_tickformat='.0%',
            template=PLOTLY_TEMPLATE,
            height=450
        )
        st.plotly_chart(compliance_fig, config=PLOTLY_CONFIG)


st.markdown("---")
st.caption(f"IntelliWaste Dashboard v1.6 | Last Event: {filtered_df['absolute_time'].max().strftime('%Y-%m-%d %H:%M:%S')}")