// ✅ Features (EV + E-VISION merged)
const featuresEV = ["Duration","UserType","TrafficA","TrafficB"];
const featuresEvision = ["Battery%","Avg kWh","Sessions_30d","Duration"];
let activeFeatures = [...featuresEV, ...featuresEvision];

let layers=[4,2]; // default hidden layers
let epoch=0, training=false;

function $(id){ return document.getElementById(id); }

// 🔧 Render features
function renderFeatures(){
  const box=$("featureBox"); box.innerHTML="";
  activeFeatures.forEach(f=>{
    const div=document.createElement("div");
    div.innerHTML=`<label><input type="checkbox" checked> ${f}</label>`;
    box.appendChild(div);
  });
}
renderFeatures();

// 🔧 Render inputs for prediction
function renderInputs(){
  const box=$("inputBox"); box.innerHTML="";
  activeFeatures.forEach(f=>{
    const ib=document.createElement("label");
    ib.innerHTML=`${f}: <input type="number" id="in_${f}" step="any" value="1">`;
    box.appendChild(ib);
  });
}
renderInputs();

// 🔧 Render hidden layers
function renderLayers(){
  const box=$("layersBox"); box.innerHTML="";
  layers.forEach((n,i)=>{
    const div=document.createElement("div");
    div.innerHTML=`Layer ${i+1}: <input type="number" min="1" max="16" value="${n}" data-i="${i}" class="layerInput"> neurons`;
    box.appendChild(div);
  });
}
renderLayers();

// 🧠 Neural Network Visualization with D3
function renderNN(){
  const svg=d3.select("#nn_svg");
  svg.selectAll("*").remove();
  const w=+svg.node().clientWidth, h=+svg.node().clientHeight;
  const gap=w/(layers.length+3);
  const nodeCoords=[];
  const layerSizes=[activeFeatures.length,...layers,3]; // 3 outputs

  layerSizes.forEach((n,i)=>{
    const x=(i+1)*gap, step=h/(n+1);
    for(let j=0;j<n;j++){
      nodeCoords.push({x,y:(j+1)*step,layer:i});
    }
  });

  // connections
  nodeCoords.forEach(a=>{
    nodeCoords.forEach(b=>{
      if(b.layer===a.layer+1){
        svg.append("line")
          .attr("x1",a.x).attr("y1",a.y)
          .attr("x2",b.x).attr("y2",b.y)
          .attr("stroke",Math.random()>0.5?"#0af":"#f60")
          .attr("stroke-width",Math.random()*2+1)
          .attr("opacity",0.4)
          .transition().duration(1000).attr("opacity",0.9);
      }
    });
  });

  // nodes
  svg.selectAll("circle").data(nodeCoords).enter()
    .append("circle")
    .attr("cx",d=>d.x).attr("cy",d=>d.y).attr("r",10)
    .attr("fill","#111").attr("stroke","#0ff").attr("stroke-width",2)
    .transition().duration(800).attr("fill","#0ff").attr("r",12);
}
renderNN();

// ➕ ➖ Add/remove layers
$("addLayer").onclick=()=>{ layers.push(3); renderLayers(); renderNN(); };
$("removeLayer").onclick=()=>{ if(layers.length>0) layers.pop(); renderLayers(); renderNN(); };

// 📊 Charts
const lossChart=new Chart($("lossChart"),{
  type:'line',
  data:{labels:[],datasets:[{label:"Loss",data:[],borderColor:"#0ff"}]}
});
const featChart=new Chart($("featChart"),{
  type:'bar',
  data:{labels:activeFeatures,datasets:[{label:"Importance",data:Array(activeFeatures.length).fill(0),backgroundColor:"#0ff"}]},
  options:{indexAxis:'y'}
});

// ▶️⏸️ Training loop simulation
$("playBtn").onclick=()=>{ training=true; loopTrain(); };
$("pauseBtn").onclick=()=>training=false;

function loopTrain(){
  if(!training) return;
  epoch++;
  $("epochCount").innerText=epoch;
  $("trainLoss").innerText=(Math.exp(-epoch/20)+Math.random()*0.01).toFixed(3);
  $("testLoss").innerText=(Math.exp(-epoch/22)+Math.random()*0.02).toFixed(3);

  lossChart.data.labels.push(epoch);
  lossChart.data.datasets[0].data.push(parseFloat($("trainLoss").innerText));
  if(lossChart.data.labels.length>50){
    lossChart.data.labels.shift();
    lossChart.data.datasets[0].data.shift();
  }
  lossChart.update();

  featChart.data.datasets[0].data=activeFeatures.map(()=>Math.random());
  featChart.update();

  renderNN();
  drawHeatmap();
  setTimeout(loopTrain,400);
}

// 🔮 Predict demo
$("predictBtn").onclick=()=>{
  const vals={}; activeFeatures.forEach(f=>vals[f]=parseFloat($("in_"+f).value)||0);

  const el=(vals["Duration"]*10+(vals["TrafficA"]||0)/50+(vals["TrafficB"]||0)/100).toFixed(2);
  const cost=((vals["Avg kWh"]||0)*5+(vals["Battery%"]||0)/2).toFixed(2);
  const total=(vals["Duration"]*8+(vals["Sessions_30d"]||0)).toFixed(2);

  $("gaugeEl").innerText=`🔋 El_kWh: ${el}`;
  $("gaugeCost").innerText=`💰 Cost: ₹${cost}`;
  $("gaugeTotal").innerText=`⚡ Total: ${total} kWh`;
};

// 🌈 Heatmap demo
const ctx=$("heatmap").getContext("2d");
function drawHeatmap(){
  const w=$("heatmap").width=$("heatmap").clientWidth;
  const h=$("heatmap").height=$("heatmap").clientHeight;
  const img=ctx.createImageData(w,h);
  for(let i=0;i<img.data.length;i+=4){
    const v=Math.random();
    img.data[i]=v*255;
    img.data[i+1]=(1-v)*255;
    img.data[i+2]=150;
    img.data[i+3]=255;
  }
  ctx.putImageData(img,0,0);
}
drawHeatmap();
