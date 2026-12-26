(function(){
"use strict";
var SHEET_URL="";            // Dán URL Google Apps Script Web App (xem ../google-apps-script-thu-lead-spa.gs) để lead/đơn vào Google Sheet
var EMAIL="luuthimo9191@gmail.com";
var ENDPOINT="https://formsubmit.co/ajax/"+EMAIL;
var HOT="0909 441 570";
var P=window.SPA_PRODUCTS||[];
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var money=function(n){return n.toLocaleString("vi-VN")+"đ"};
var esc=function(s){return String(s||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var cart={};try{cart=JSON.parse(localStorage.getItem("spa_cart")||"{}")}catch(e){}
var cat="Tất cả",q="";

function save(){try{localStorage.setItem("spa_cart",JSON.stringify(cart))}catch(e){}renderCart()}
function send(payload,subject){
  var t=[];
  if(SHEET_URL)t.push(fetch(SHEET_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(payload)}).catch(function(){}));
  var body=Object.assign({},payload,{_subject:subject,_template:"table",_captcha:"false"});
  t.push(fetch(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify(body)}).catch(function(){}));
  if(window.dataLayer)window.dataLayer.push({event:"spa_shop_"+(payload.loai||"lead")});
  return Promise.all(t);
}
function okPhone(s){var d=String(s||"").replace(/\D/g,"");return d.length>=9&&d.length<=12}

/* ===== SẢN PHẨM ===== */
function renderTabs(){
  var cats=["Tất cả"].concat(P.map(function(p){return p.cat}).filter(function(v,i,a){return a.indexOf(v)===i}));
  $("#tabs").innerHTML=cats.map(function(c){return '<button class="tab'+(c===cat?' on':'')+'" data-c="'+esc(c)+'">'+esc(c)+'</button>'}).join("");
}
function renderProducts(){
  var list=P.filter(function(p){return (cat==="Tất cả"||p.cat===cat)&&(!q||(p.name+" "+p.desc).toLowerCase().indexOf(q)>-1)});
  $("#grid").innerHTML=list.length?list.map(function(p){
    var im=p.img?'<img src="'+esc(p.img)+'" alt="'+esc(p.name)+'" loading="lazy">':p.emoji;
    var act=p.price>0?'<button class="btn sm" data-add="'+p.id+'">Thêm vào giỏ</button>':'<button class="btn sm blue" data-consult="'+esc(p.name)+'">Tư vấn</button>';
    return '<div class="pr">'+(p.tag?'<span class="tg">'+esc(p.tag)+'</span>':'')+'<div class="im">'+im+'</div><div class="bd"><small>'+esc(p.cat)+'</small><h3>'+esc(p.name)+'</h3><p>'+esc(p.desc)+'</p><div class="row"><span class="price">'+(p.price>0?money(p.price):'Liên hệ')+'</span>'+act+'</div></div></div>';
  }).join(""):'<p class="note">Chưa tìm thấy sản phẩm phù hợp — hãy nhắn Mơ để được tư vấn nhé.</p>';
}
/* ===== GIỎ ===== */
function items(){return Object.keys(cart).map(function(id){var p=P.filter(function(x){return x.id===id})[0];return p?{p:p,n:cart[id]}:null}).filter(Boolean)}
function total(){return items().reduce(function(s,i){return s+i.p.price*i.n},0)}
function renderCart(){
  var it=items(),cnt=it.reduce(function(s,i){return s+i.n},0);
  $("#cnt").textContent=cnt;
  $("#cartBody").innerHTML=it.length?it.map(function(i){return '<div class="ci"><div class="e">'+i.p.emoji+'</div><div><b>'+esc(i.p.name)+'</b><div class="qty"><button data-dec="'+i.p.id+'">−</button><span>'+i.n+'</span><button data-inc="'+i.p.id+'">+</button></div></div><div style="text-align:right"><div class="price" style="font-size:14px">'+money(i.p.price*i.n)+'</div><button class="x" data-del="'+i.p.id+'">🗑</button></div></div>'}).join(""):'<p class="note" style="margin-top:40px">Giỏ hàng đang trống 🌿</p>';
  $("#cartTotal").textContent=money(total());
  $("#checkoutBtn").disabled=!it.length;
}
function openCart(o){$("#drawer").classList.toggle("on",o);$("#ov").classList.toggle("on",o)}
function openModal(id,o){$("#"+id).classList.toggle("on",o);$("#ov").classList.toggle("on",o)}
function toast(m){var t=document.createElement("div");t.textContent=m;t.style.cssText="position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#1f2937;color:#fff;padding:10px 18px;border-radius:99px;font-size:13px;z-index:200";document.body.appendChild(t);setTimeout(function(){t.remove()},1600)}

/* ===== TƯ VẤN NHANH ===== */
var sel={need:"",who:""};
var RECO={
 "Đau mỏi cổ vai gáy / lưng":["sp01","sp02","sp07"],
 "Làn da":["sp03","sp04"],
 "Tiêu hóa / đường ruột":["sp05"],
 "Bổ sung dinh dưỡng":["sp06","sp05"],
 "Quà tặng cho người thân":["sp07"]
};
function renderReco(){
  if(!sel.need){$("#reco").innerHTML="";return}
  var ids=RECO[sel.need]||[];
  var names=ids.map(function(id){var p=P.filter(function(x){return x.id===id})[0];return p?'<li><b>'+esc(p.name)+'</b> — '+(p.price>0?money(p.price):'liên hệ')+' <a href="#shop" data-pick="'+id+'" style="color:var(--pink);font-weight:700">xem</a></li>':''}).join("");
  $("#reco").innerHTML='<b>Gợi ý tham khảo cho nhu cầu "'+esc(sel.need)+'":</b><ul>'+names+'</ul><div class="legal">Đây là gợi ý hỗ trợ chăm sóc sức khỏe chủ động, không phải chẩn đoán hay thay thế thuốc/ý kiến bác sĩ. Nếu đau kéo dài, tê yếu tay chân, khó thở, sốt… hãy đi khám chuyên khoa.</div>';
}

/* ===== SỰ KIỆN ===== */
document.addEventListener("click",function(e){
  var t=e.target.closest("button,a");if(!t)return;var d=t.dataset;
  if(d.c){cat=d.c;renderTabs();renderProducts()}
  if(d.add){cart[d.add]=(cart[d.add]||0)+1;save();toast("Đã thêm vào giỏ ✓")}
  if(d.inc){cart[d.inc]++;save()}
  if(d.dec){cart[d.dec]--;if(cart[d.dec]<=0)delete cart[d.dec];save()}
  if(d.del){delete cart[d.del];save()}
  if(d.consult!==undefined){$("#cf [name=ghi_chu]").value="Quan tâm: "+d.consult;location.hash="#tu-van"}
  if(d.pick){var p=P.filter(function(x){return x.id===d.pick})[0];if(p){q=p.name.toLowerCase();cat="Tất cả";$("#q").value=p.name;renderTabs();renderProducts()}}
  if(t.id==="cartOpen")openCart(true);
  if(t.id==="cartClose"||t.id==="ov"){openCart(false);["ckModal","popup"].forEach(function(m){openModal(m,false)});$("#ov").classList.remove("on")}
  if(t.id==="checkoutBtn"){openCart(false);openModal("ckModal",true);$("#ckSum").textContent=items().length+" sản phẩm · Tổng: "+money(total())}
  if(d.close){openModal(d.close,false)}
  if(d.openPopup!==undefined){e.preventDefault();openModal("popup",true)}
  if(d.need){sel.need=d.need;$$("[data-need]").forEach(function(c){c.classList.toggle("on",c===t)});renderReco()}
});
$("#ov").addEventListener("click",function(){openCart(false);["ckModal","popup"].forEach(function(m){$("#"+m).classList.remove("on")});$("#ov").classList.remove("on")});
$$(".modal").forEach(function(m){m.addEventListener("click",function(e){if(e.target===m){m.classList.remove("on");$("#ov").classList.remove("on")}})});
$("#q").addEventListener("input",function(){q=this.value.trim().toLowerCase();renderProducts()});

function bind(id,build,subject,okMsg){
  var f=$("#"+id);if(!f)return;
  f.addEventListener("submit",function(e){
    e.preventDefault();var er=$(".err",f),v=function(n){var el=f.querySelector('[name="'+n+'"]');return el?el.value.trim():""};
    er.style.display="none";
    if(!v("ten")){er.textContent="Vui lòng nhập họ tên.";er.style.display="block";return}
    if(!okPhone(v("sdt"))){er.textContent="Vui lòng nhập đúng SĐT/Zalo (9–11 số).";er.style.display="block";return}
    var c=f.querySelector('[name="dong_y"]');if(c&&!c.checked){er.textContent="Vui lòng đồng ý chính sách bảo mật dữ liệu cá nhân.";er.style.display="block";return}
    var b=$("button[type=submit]",f),old=b.textContent;b.disabled=true;b.textContent="Đang gửi...";
    var pl=build(v);pl.thoi_gian=new Date().toLocaleString("vi-VN");pl.kenh="Cửa hàng Spa (tách biệt BĐS)";pl.ten=v("ten");pl.sdt=v("sdt");
    send(pl,subject+pl.ten+" — "+pl.sdt).finally(function(){
      b.disabled=false;b.textContent=old;f.style.display="none";var o=$(".ok",f.parentElement);o.innerHTML=okMsg(pl);o.style.display="block";
      if(id==="ckf"){cart={};save()}
    });
  });
}
bind("cf",function(v){return{loai:"Tư vấn",nhu_cau:v("nhu_cau")||sel.need,tinh_trang:v("ghi_chu"),email:v("email"),khung_gio:v("gio")}},"🌸 Tư vấn Spa mới: ",function(p){return "Cảm ơn <b>"+esc(p.ten)+"</b>! Mơ đã nhận yêu cầu tư vấn và sẽ liên hệ qua <b>"+esc(p.sdt)+"</b> sớm nhất. Cần gấp: Zalo/hotline <b>"+HOT+"</b>."});
bind("lf",function(v){return{loai:"Lead cẩm nang",nhu_cau:"Nhận Cẩm nang PDF",email:v("email")}},"🎁 Lead cẩm nang: ",function(p){return "Cảm ơn <b>"+esc(p.ten)+"</b>! Tải cẩm nang tại <a href='../quatang/' style='color:var(--pink);font-weight:700'>trang Quà tặng</a> hoặc nhắn Zalo <b>"+HOT+"</b>."});
bind("pf",function(v){return{loai:"Lead pop-up",nhu_cau:"Nhận ưu đãi / cẩm nang",email:v("email")}},"🎁 Lead pop-up: ",function(p){return "Cảm ơn <b>"+esc(p.ten)+"</b>! Mơ sẽ gửi cẩm nang & ưu đãi qua <b>"+esc(p.sdt)+"</b>."});
bind("ckf",function(v){
  var it=items();return{loai:"ĐƠN HÀNG",email:v("email"),dia_chi:v("dia_chi"),thanh_toan:v("pay"),ghi_chu:v("ghi_chu"),
  don_hang:it.map(function(i){return i.p.name+" x"+i.n+" = "+money(i.p.price*i.n)}).join(" | "),tong_tien:money(total())+" (chưa gồm phí ship)"}
},"🛒 ĐƠN HÀNG MỚI: ",function(p){return "Đặt hàng thành công! Cảm ơn <b>"+esc(p.ten)+"</b>. Tổng: <b>"+esc(p.tong_tien)+"</b>. Mơ sẽ gọi <b>"+esc(p.sdt)+"</b> xác nhận đơn & phí ship. Hỗ trợ: <b>"+HOT+"</b>."});

/* pop-up thu lead 1 lần/phiên */
setTimeout(function(){try{if(sessionStorage.getItem("shop_pop"))return;sessionStorage.setItem("shop_pop","1")}catch(e){}openModal("popup",true)},15000);

renderTabs();renderProducts();renderCart();
})();
