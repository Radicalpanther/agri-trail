// Shared sample records for the two local demo accounts.
function createPortalDemo(farms, crops, farmCropsMap) {
  const {calculateBookingPrice} = require('lib/pricing');
  const guest = 'Ananya Kulkarni';
  const today = new Date();
  function dateAt(offset) {
    return new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()+offset))
      .toISOString().slice(0,10);
  }
  const key = 'agritrails.preview.' + dateAt(0);
  const changes = JSON.parse(sessionStorage.getItem(key) || '{}');
  const rates = {'farm-2':85000,'farm-3':75000,'farm-4':65000};
  const listings = farms.filter(f=>['farm-1','farm-2','farm-3','farm-4','farm-5'].includes(f.id)).map(f=>({
    ...f, published:true, image_url:f.image, price_paise:f.pricePaise,
    host_name:f.hostName, host_phone:f.hostPhone, max_guests:f.maxGuests,
    landmark_note:f.landmarkNote, directions_steps:f.directionsSteps,
    crops:(farmCropsMap[f.slug] || []).map(crop_id=>({crop_id})),
    allows_day_visit:!!rates[f.id], day_visit_price_paise:rates[f.id],
    day_visit_start:'09:00', day_visit_end:'17:00'
  }));
  function item(id,farm_id,name,unit,price,stock) {
    return {id,farm_id,name,unit,price_paise:price*100,stock};
  }
  const products = [
    item('cashew','farm-1','Roasted Konkan cashews','250 g',340,18),
    item('kokum','farm-2','Kokum syrup','500 ml',195,12),
    item('jam','farm-3','Strawberry preserve','300 g',265,7),
    item('gur','farm-4','Organic jaggery','500 g',180,32),
    item('raisins','farm-5','Sun-dried raisins','250 g',145,23)
  ];
  function stay(id, farmId, name, offset, guests, nights, status, pickup) {
    const farm = listings.find(f=>f.id===farmId);
    const visitType = nights ? 'overnight' : 'day';
    const tourist = {full_name:name};
    const reservations = [];
    if (pickup) {
      const [sku,qty,state] = pickup;
      const product = products.find(p=>p.id===sku && p.farm_id===farmId);
      reservations.push({id:id+'-P',product,qty,status:state,tourist});
    }
    const price = calculateBookingPrice({
      visitType, guests, nights,
      ratePerGuestPaise:nights ? farm.price_paise : farm.day_visit_price_paise,
      addOns:reservations.map(r=>({pricePaise:r.product.price_paise,qty:r.qty}))
    });
    return {id,farm,tourist,guest_name:name,check_in:dateAt(offset),guests,nights,
      visit_type:visitType,status,total_paise:price.totalPaise,reservations};
  }
  const bookings = [
    stay('AT-7MK42','farm-4','Nikhil Shah',1,4,0,'confirmed',['gur',3,'ready']),
    stay('AT-8KP36','farm-1',guest,4,2,2,'confirmed',['cashew',2,'reserved']),
    stay('AT-3RD92','farm-2','Sneha Desai',6,5,1,'pending'),
    stay('AT-5VB17','farm-5','Arjun Rao',9,3,2,'confirmed',['raisins',2,'reserved']),
    stay('AT-9HT54','farm-3',guest,16,4,0,'pending'),
    stay('AT-2LA83','farm-5',guest,-23,2,1,'completed',['raisins',1,'collected']),
    stay('AT-6JN28','farm-2',guest,-67,3,2,'completed',['kokum',2,'collected'])
  ];
  const reservations = bookings.flatMap(b=>b.reservations);
  const groups = {bookings,reservations,products,farms:listings};
  for (const rows of Object.values(groups)) {
    for (const row of rows) Object.assign(row,changes[row.id]);
  }
  function update(group,id,patch) {
    const row = groups[group].find(r=>r.id===id);
    if (!row) return false;
    Object.assign(row,patch);
    changes[id] = {...changes[id],...patch};
    sessionStorage.setItem(key,JSON.stringify(changes));
    return true;
  }
  function overview() {
    const upcoming = bookings.filter(b=>['confirmed','pending'].includes(b.status));
    const stats = {
      upcomingGuests:upcoming.reduce((sum,b)=>sum+b.guests,0),
      thisMonthEarningsPaise:bookings.filter(b=>['confirmed','completed'].includes(b.status)
        && b.check_in.slice(0,7)===dateAt(0).slice(0,7)).reduce((sum,b)=>sum+b.total_paise,0),
      newProduceOrders:reservations.filter(r=>['reserved','ready'].includes(r.status)).length
    };
    return {farmerId:'demo',profile:{role:'farmer',full_name:'Rajesh Patil'},isDemo:true,
      stats,farms:listings,bookings:upcoming,products,availableCrops:crops,
      reservations:reservations.filter(r=>r.status!=='collected')};
  }
  return {overview,update,listings,guest,stays:bookings.filter(b=>b.guest_name===guest)};
}
