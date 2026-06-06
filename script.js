const API = "http://localhost:9999";
console.log("SCRIPT LOADED SUCCESSFULLY");

/* =========================
   SOCKET
========================= 

let socket = null;

if (typeof io !== "undefined") {

  socket = io(API);

  socket.on("connect", () => {
    console.log("Socket Connected:", socket.id);
  });

} else {

  console.warn("Socket.IO not loaded");

  socket = {
    emit: () => {},
    on: () => {}
  };
}
/* =========================
   GLOBAL VARIABLES
========================= */

let map;

let severityChart;
let hospitalChart;
let trendChart;

let hospitalStats = {};
let alertCount = 0;

/* =========================
   SECTION SWITCH
========================= */

function show(id){

  const sections =
    document.querySelectorAll(".section");

  sections.forEach((section)=>{
    section.classList.remove("active");
  });

  document
    .getElementById(id)
    .classList.add("active");

  // FIX MAP SIZE
  if(id === "dashboard"){

    setTimeout(()=>{

      if(map){
        map.invalidateSize();
      }

    },300);
  }
}

/* =========================
   REGISTER
========================= */

async function register(){

  try{

    const res = await fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: document.getElementById("rname").value,
        email: document.getElementById("remail").value,
        password: document.getElementById("rpass").value
      })
    });

    const data = await res.json();

    if(res.ok){

      alert("Registered Successfully");

      // switch to login page
      show("login");

    } else {
      alert(data.message || "Register Failed");
    }

  } catch(err){
    console.log(err);
    alert("Register Failed");
  }
}

/* =========================
   LOGIN
========================= */
async function login(e){
  if(e) e.preventDefault();

  const res = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: document.getElementById("lemail").value,
      password: document.getElementById("lpass").value
    })
  });

  const data = await res.json();

  if(res.ok){
    localStorage.setItem("token", data.token);
    alert("Login Successful");
          show("report");

  } else {
    alert(data.message);
  }
}
/* =========================
   REPORT ACCIDENT
========================= */

async function reportAccident(){

  try{

    const token =
      localStorage.getItem("token");

    if(!token){

      alert("Please Login First");
      return;
    }

    const formData = new FormData();

    formData.append(
      "description",
      document.getElementById("desc").value
    );

    formData.append(
      "severity",
      document.getElementById("severity").value
    );

    formData.append(
      "latitude",
      document.getElementById("lat").value
    );

    formData.append(
      "longitude",
      document.getElementById("lng").value
    );

    const image =
      document.getElementById("img").files[0];

    if(image){

      formData.append(
        "image",
        image
      );
    }

    const res = await fetch(
      `${API}/api/reports/create`,
      {
        method:"POST",

        headers:{
          Authorization:`Bearer ${token}`
        },

        body:formData
      }
    );

    const data = await res.json();

    if(res.ok){

      socket.emit("newReport", {

        severity:
          document.getElementById("severity").value,

        latitude:
          document.getElementById("lat").value,

        longitude:
          document.getElementById("lng").value
      });

      alert("Report Submitted");

      loadReports();

      loadDashboard();

      loadTrendChart();

      show("reports");

    }else{

      alert(data.message || "Report Failed");
    }

  }
  catch(err){

    console.log(err);

    alert("Report Failed");
  }
}

/* =========================
   LIVE SOCKET
========================= */

socket.on("receiveReport",(data)=>{

  console.log("LIVE REPORT:",data);

  alert(
    `🚨 ${data.severity} Accident Reported`
  );

  alertCount++;

  const alertBox =
    document.getElementById("alerts");

  if(alertBox){

    alertBox.innerText = alertCount;
  }

  if(map){

    L.marker([
      Number(data.latitude),
      Number(data.longitude)
    ])
    .addTo(map)
    .bindPopup(
      `🚨 ${data.severity} Accident`
    );

    map.setView(
      [
        Number(data.latitude),
        Number(data.longitude)
      ],
      14
    );
  }

  loadReports();

  loadDashboard();

  loadTrendChart();
});

/* =========================
   ADD HOSPITAL
========================= */

async function addHospital(){

  try{

    const res = await fetch(
      `${API}/api/hospitals/add`,
      {
        method:"POST",

        headers:{
          "Content-Type":"application/json"
        },

        body:JSON.stringify({

          name:
            document.getElementById("hname").value,

          email:
            document.getElementById("hemail").value,

          location:
            document.getElementById("hloc").value,
        }),
      }
    );

    const data = await res.json();

    if(res.ok){

      alert("Hospital Added");

      loadHospitals();

      loadDashboard();

    }else{

      alert(data.message || "Hospital Add Failed");
    }

  }
  catch(err){

    console.log(err);

    alert("Hospital Add Failed");
  }
}

/* =========================
   LOAD HOSPITALS
========================= */

async function loadHospitals(){

  try{

    const res = await fetch(
      `${API}/api/hospitals/all`
    );

    const hospitals = await res.json();

    const list =
      document.getElementById("hospitalList");

    list.innerHTML = "";

    if(hospitals.length === 0){

      list.innerHTML =
        "<h2>No Hospitals Found</h2>";

      return;
    }

    hospitals.forEach((h)=>{

      list.innerHTML += `

        <div class="card-box">

          <h2>${h.name}</h2>

          <p>📍 ${h.location}</p>

          <p>✉ ${h.email}</p>

          <button onclick="sendAlert('${h.name}')">
            Send Alert
          </button>

        </div>

      `;
    });

    renderHospitalChart(hospitals);

  }
  catch(err){

    console.log(err);
  }
}

/* =========================
   LOAD REPORTS
========================= */

async function loadReports(){

  try{

    const res = await fetch(
      `${API}/api/reports/all`
    );

    const reports = await res.json();

    const reportList =
      document.getElementById("reportList");

    reportList.innerHTML = "";

    if(reports.length === 0){

      reportList.innerHTML =
        "<h2>No Reports Found</h2>";

      return;
    }

    // REMOVE OLD MARKERS
    if(map){

      map.eachLayer((layer)=>{

        if(
          layer instanceof L.Marker
        ){
          map.removeLayer(layer);
        }

      });
    }

    reports.forEach((r)=>{

      reportList.innerHTML += `

        <div class="card-box">

          <h2>${r.severity}</h2>

          <p>${r.description || ""}</p>

          <p>📍 ${r.latitude}</p>

          <p>📍 ${r.longitude}</p>

          ${
            r.image
            ?
            `
            <img
              src="${r.image}"
            >
            `
            :
            ""
          }

        </div>

      `;

      // MAP MARKER
      if(map){

        L.marker([
          Number(r.latitude),
          Number(r.longitude)
        ])
        .addTo(map)
        .bindPopup(
          `🚨 ${r.severity}`
        );
      }
    });

    renderSeverityChart(reports);

  }
  catch(err){

    console.log(err);

    alert("Reports Load Failed");
  }
}

/* =========================
   SEND ALERT
========================= */

function sendAlert(name){

  alertCount++;

  document.getElementById(
    "alerts"
  ).innerText = alertCount;

  if(!hospitalStats[name]){

    hospitalStats[name] = 0;
  }

  hospitalStats[name]++;

  renderLeaderboard();

  alert(
    `Emergency Alert Sent To ${name}`
  );
}

/* =========================
   INIT MAP
========================= */

function initMap(){

  map = L.map("map").setView(
    [28.6139,77.2090],
    10
  );

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      attribution:"© OpenStreetMap"
    }
  ).addTo(map);
}

/* =========================
   DASHBOARD
========================= */

async function loadDashboard(){

  try{

    const reportsRes =
      await fetch(`${API}/api/reports/all`);

    const hospitalsRes =
      await fetch(`${API}/api/hospitals/all`);

    const reports =
      await reportsRes.json();

    const hospitals =
      await hospitalsRes.json();

    document.getElementById(
      "totalReports"
    ).innerText = reports.length;

    const critical =
      reports.filter(
        r => r.severity === "Critical"
      ).length;

    document.getElementById(
      "criticalCases"
    ).innerText = critical;

    document.getElementById(
      "totalHospitals"
    ).innerText = hospitals.length;

    document.getElementById(
      "alerts"
    ).innerText = alertCount;

  }
  catch(err){

    console.log(err);
  }
}

/* =========================
   PIE CHART
========================= */

function renderSeverityChart(reports){

  let low = 0;
  let medium = 0;
  let critical = 0;

  reports.forEach((r)=>{

    if(r.severity === "Low"){
      low++;
    }

    else if(r.severity === "Medium"){
      medium++;
    }

    else if(r.severity === "Critical"){
      critical++;
    }
  });

  const ctx =
    document
    .getElementById("severityPie")
    .getContext("2d");

  if(severityChart){

    severityChart.destroy();
  }

  severityChart = new Chart(ctx,{

    type:"pie",

    data:{

      labels:[
        "Low",
        "Medium",
        "Critical"
      ],

      datasets:[{

        data:[
          low,
          medium,
          critical
        ],

        backgroundColor:[
          "#2ecc71",
          "#f1c40f",
          "#e74c3c"
        ]
      }]
    },

    options:{
      responsive:true,
      maintainAspectRatio:false
    }
  });
}

/* =========================
   HOSPITAL CHART
========================= */

function renderHospitalChart(hospitals){

  const ctx =
    document
    .getElementById("hospitalChart")
    .getContext("2d");

  if(hospitalChart){

    hospitalChart.destroy();
  }

  hospitalChart = new Chart(ctx,{

    type:"bar",

    data:{

      labels:
        hospitals.map(h => h.name),

      datasets:[{

        label:"Hospitals",

        data:
          hospitals.map(
            (h,index)=> index + 1
          ),

        backgroundColor:"#d32f2f"
      }]
    },

    options:{
      responsive:true,
      maintainAspectRatio:false
    }
  });
}

/* =========================
   LEADERBOARD
========================= */

function renderLeaderboard(){

  const board =
    document.getElementById("leaderboard");

  let sorted =
    Object.entries(hospitalStats)
    .sort((a,b)=> b[1] - a[1]);

  let html = "";

  if(sorted.length === 0){

    html =
      "<p>No Alerts Sent Yet</p>";
  }

  sorted.forEach(([name,count],index)=>{

    html += `

      <div class="card-box">

        <h3>
          #${index + 1} ${name}
        </h3>

        <p>
          Alerts Sent: ${count}
        </p>

      </div>

    `;
  });

  board.innerHTML = html;
}

/* =========================
   TREND CHART
========================= */

async function loadTrendChart(){

  try{

    const res = await fetch(
      `${API}/api/reports/all`
    );

    const reports = await res.json();

    const reportCounts = {};

    reports.forEach((report)=>{

      const date =
        new Date(
          report.createdAt
        ).toLocaleDateString();

      if(reportCounts[date]){

        reportCounts[date]++;

      }else{

        reportCounts[date] = 1;
      }

    });

    const labels =
      Object.keys(reportCounts);

    const data =
      Object.values(reportCounts);

    const ctx =
      document
      .getElementById("trendChart")
      .getContext("2d");

    if(trendChart){

      trendChart.destroy();
    }

    trendChart = new Chart(ctx,{

      type:"line",

      data:{

        labels:labels,

        datasets:[{

          label:"Reports Per Day",

          data:data,

          borderColor:"#e74c3c",

          backgroundColor:
            "rgba(231,76,60,0.2)",

          borderWidth:3,

          tension:0.4,

          fill:true
        }]
      },

      options:{

        responsive:true,

        maintainAspectRatio:false
      }
    });

  }
  catch(err){

    console.log(err);
  }
}

/* =========================
   AUTO LOAD
========================= */

document.addEventListener(
  "DOMContentLoaded",
  ()=>{

    initMap();

    loadHospitals();

    loadReports();

    loadDashboard();

    loadTrendChart();

    renderLeaderboard();
  }
);