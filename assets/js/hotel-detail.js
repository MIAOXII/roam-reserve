(function(RR){
"use strict";
const root=document.querySelector("#hotel-detail-content");
if(!root)return;
const id=new URLSearchParams(location.search).get("id");
const found=RR.destinations.flatMap(d=>RR.hotelsIn(d.slug).map(h=>({...h,destination:d}))).find(h=>h.id===id);
if(!found){
 document.querySelector("#hotel-detail-title").textContent="Stay details unavailable";
 root.innerHTML='<div class="empty-state"><h2>We could not find this hotel</h2><p>Return to the hotel search and open a stay from the results.</p><a class="btn btn-gold" href="hotels.html">Find hotels</a></div>';return;
}
const ci=new URLSearchParams(location.search).get("in")||RR.addDays(RR.today(),14);
const co=new URLSearchParams(location.search).get("out")||RR.addDays(ci,3);
const rooms=Math.max(1,Number(new URLSearchParams(location.search).get("rooms"))||1);
const guests=Math.max(1,Number(new URLSearchParams(location.search).get("guests"))||2);
const availability=RR.hotelsAvailable(found.slug,ci,co,rooms).find(h=>h.id===found.id);
document.querySelector("#hotel-detail-title").textContent=found.name;
document.querySelector("#hotel-detail-subtitle").textContent=`${found.destination.name}, ${found.destination.country} · ${found.stars}-star stay`;
const total=found.nightUsd*RR.nights(ci,co)*rooms;
root.innerHTML=`<div class="hotel-detail-grid">
 <div class="hotel-detail-visual" role="img" aria-label="Hotel stay atmosphere"></div>
 <div class="hotel-detail-copy"><span class="tag">${found.stars}-star stay</span><h2>${RR.esc(found.name)}</h2>
 <p class="hotel-address">${RR.esc(found.address)}</p><p>${RR.esc(found.description)}</p><p class="hotel-location-note">${RR.esc(found.locationNote)}</p>
 <div class="hotel-rating"><strong>★ ${found.rating}/5</strong><span>Sample property rating</span></div>
 <h3>Stay highlights</h3><div class="tags">${found.highlights.map(x=>`<span class="tag">${RR.esc(x)}</span>`).join("")}</div>
 <h3>Facilities</h3><div class="tags">${found.amenities.map(x=>`<span class="tag">${RR.esc(x)}</span>`).join("")}</div>
 <h3>Room options</h3><div class="hotel-room-options">${found.roomOptions.map(r=>`<div class="hotel-room-option"><strong>${RR.esc(r.name)}</strong><span>${RR.esc(r.detail)}</span><small data-price-usd="${Math.round(found.nightUsd*r.multiplier)}">${RR.fmt(Math.round(found.nightUsd*r.multiplier))} / night / room</small></div>`).join("")}</div>
 <h3>Important stay information</h3><ul class="hotel-policy-list">${found.policies.map(x=>`<li>${RR.esc(x)}</li>`).join("")}</ul>
 <div class="hotel-info-grid"><div><small>Check-in</small><strong>${found.checkIn}</strong></div><div><small>Check-out</small><strong>${found.checkOut}</strong></div><div><small>Dates</small><strong>${RR.shortDate(ci)} – ${RR.shortDate(co)}</strong></div><div><small>Rooms / guests</small><strong>${rooms} / ${guests}</strong></div></div>
 <div class="hotel-book-panel"><div><small>Estimated stay total</small><strong data-price-usd="${total}">${RR.fmt(total)}</strong><small>${RR.fmt(found.nightUsd)} per night · per room</small></div>
 <button type="button" class="btn btn-gold" id="hotel-detail-add" ${availability?"":"disabled"}>${availability?"Add stay to cart":"Not available for selected dates"}</button></div>
 <p class="muted">Sample property listing: room descriptions, ratings, facilities, availability and prices are illustrative demo data, not verified supplier information.</p>
 </div></div>`;
document.querySelector("#hotel-detail-add")?.addEventListener("click",()=>{
 if(!availability)return;
 RR.cart.add({type:"hotel",title:found.name,date:ci,detail:`${RR.prettyDate(ci)} → ${RR.prettyDate(co)} · ${RR.nights(ci,co)} nights · ${rooms} room(s) · ${guests} guest(s)`,totalUsd:total});
 RR.toast("Stay added to cart");
});
RR.onCurrency(()=>{root.querySelectorAll("[data-price-usd]").forEach(price=>{price.textContent=RR.fmt(Number(price.dataset.priceUsd));});});
})(window.RR);