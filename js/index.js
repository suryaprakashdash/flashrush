const initialProducts = [
      {id:1,name:"Sonic Pro Headphones",category:"tech",label:"AUDIO",emoji:"🎧",price:4999,old:7999,stock:4,total:10,description:"Immersive sound, adaptive noise cancellation and all-day comfort."},
      {id:2,name:"Aero Smart Watch",category:"tech",label:"WEARABLES",emoji:"⌚",price:2999,old:5999,stock:8,total:20,description:"A bright display, fitness tracking and a battery made for busy days."},
      {id:3,name:"Street Runner Sneakers",category:"lifestyle",label:"STYLE",emoji:"👟",price:2199,old:3999,stock:2,total:12,description:"Lightweight everyday sneakers with a clean streetwear silhouette."},
      {id:4,name:"Studio Mini Speaker",category:"tech",label:"AUDIO",emoji:"🔊",price:1799,old:2999,stock:30,total:30,description:"Compact wireless sound with punchy bass for every room."}
    ];
    const STORAGE_KEY = "flashrush-prototype-v1";
    let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || {products:initialProducts,orders:[]};
    let selectedId = null, quantity = 1, filter = "all";
    const money = n => "₹" + n.toLocaleString("en-IN");
    const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const getProduct = id => state.products.find(p => p.id === id);

    function renderProducts(){
      const grid = document.getElementById("productGrid");
      const list = state.products.filter(p => filter === "all" || p.category === filter);
      grid.innerHTML = list.map(p => {
        const sold = p.total-p.stock, percent = Math.max(0, p.stock/p.total*100);
        return `<article class="product-card">
          <div class="product-visual"><span class="tag">${p.stock<=4 && p.stock>0 ? "ALMOST GONE" : p.label}</span><button class="heart" aria-label="Add to wishlist">♡</button><span class="emoji">${p.emoji}</span></div>
          <div class="product-info"><div class="category">${p.category}</div><h3>${p.name}</h3>
            <div class="price-line"><span class="price">${money(p.price)}</span><span class="old-price">${money(p.old)}</span><span class="discount">${Math.round((1-p.price/p.old)*100)}% OFF</span></div>
            <div class="stock-row"><span>${p.stock===0?"Sold out":p.stock+" left in this drop"}</span><span>${Math.round(sold/p.total*100)}% claimed</span></div>
            <div class="stockbar"><span style="width:${percent}%"></span></div>
            <button class="buy-btn" data-buy="${p.id}" ${p.stock===0?"disabled":""}>${p.stock===0?"SOLD OUT":"GRAB THIS DEAL →"}</button>
          </div></article>`;
      }).join("");
      grid.querySelectorAll("[data-buy]").forEach(b=>b.addEventListener("click",()=>openModal(Number(b.dataset.buy))));
    }
    function openModal(id){
      selectedId=id; quantity=1; const p=getProduct(id);
      document.getElementById("modalEmoji").textContent=p.emoji;
      document.getElementById("modalName").textContent=p.name;
      document.getElementById("modalDescription").textContent=p.description;
      document.getElementById("modalPrice").textContent=money(p.price);
      document.getElementById("qtyValue").textContent=quantity;
      document.getElementById("purchaseModal").classList.add("show");
      updateQuantity();
    }
    function updateQuantity(){
      const p=getProduct(selectedId);
      document.getElementById("qtyValue").textContent=quantity;
      document.getElementById("modalPrice").textContent=money(p.price*quantity);
      document.getElementById("qtyMinus").disabled=quantity<=1;
      document.getElementById("qtyPlus").disabled=quantity>=Math.min(5,p.stock);
      document.getElementById("confirmPurchase").disabled=p.stock<quantity;
    }
    function closeModal(){document.getElementById("purchaseModal").classList.remove("show")}
    function toast(message){const t=document.getElementById("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
    function reserve(){
      const p=getProduct(selectedId);
      if(!p || p.stock<quantity){toast("Sorry, that quantity is no longer available.");closeModal();return}
      p.stock-=quantity;
      const order={id:"FR-"+String(Date.now()).slice(-6),name:p.name,quantity,total:p.price*quantity,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};
      state.orders.unshift(order);save();renderProducts();renderDashboard();closeModal();toast("✓ Reserved! Your demo order is "+order.id);
    }
    function renderDashboard(){
      const reserved=state.orders.reduce((s,o)=>s+o.quantity,0), sales=state.orders.reduce((s,o)=>s+o.total,0), left=state.products.reduce((s,p)=>s+p.stock,0);
      document.getElementById("grossSales").textContent=money(sales);
      document.getElementById("orderCount").textContent=state.orders.length;
      document.getElementById("unitsReserved").textContent=reserved;
      document.getElementById("inventoryLeft").textContent=left;
      document.getElementById("inventoryList").innerHTML=state.products.map(p=>`<div class="inventory-row"><div>${p.emoji} ${p.name}</div><b>${p.stock}</b><span class="status">${p.stock===0?"Sold out":"In stock"}</span></div>`).join("");
      document.getElementById("recentOrders").innerHTML=state.orders.length?state.orders.slice(0,5).map(o=>`<div class="order-item"><div><b>${o.id}</b><small>${o.name} · Qty ${o.quantity} · ${o.time}</small></div><b>${money(o.total)}</b></div>`).join(""):'<p style="color:var(--muted);font-size:12px">No orders yet. Purchases will appear here.</p>';
    }
    document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts()}));
    document.getElementById("adminToggle").addEventListener("click",()=>{document.getElementById("storefront").classList.add("hidden");document.getElementById("dashboard").classList.add("show");document.querySelector("footer").style.display="none";renderDashboard();window.scrollTo(0,0)});
    document.getElementById("backToStore").addEventListener("click",()=>{document.getElementById("storefront").classList.remove("hidden");document.getElementById("dashboard").classList.remove("show");document.querySelector("footer").style.display="flex";window.scrollTo(0,0)});
    document.getElementById("closeModal").addEventListener("click",closeModal);
    document.getElementById("purchaseModal").addEventListener("click",e=>{if(e.target.id==="purchaseModal")closeModal()});
    document.getElementById("qtyMinus").addEventListener("click",()=>{quantity=Math.max(1,quantity-1);updateQuantity()});
    document.getElementById("qtyPlus").addEventListener("click",()=>{const p=getProduct(selectedId);quantity=Math.min(5,p.stock,quantity+1);updateQuantity()});
    document.getElementById("confirmPurchase").addEventListener("click",reserve);
    renderProducts();renderDashboard();

    let remaining=15*60;
    function tick(){const h=Math.floor(remaining/3600),m=Math.floor((remaining%3600)/60),s=remaining%60;document.getElementById("hours").textContent=String(h).padStart(2,"0");document.getElementById("minutes").textContent=String(m).padStart(2,"0");document.getElementById("seconds").textContent=String(s).padStart(2,"0");if(remaining>0)remaining--;}
    tick();setInterval(tick,1000);
