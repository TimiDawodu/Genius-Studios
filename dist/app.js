const rooms = [
  {id:'music', name:'Music production', intro:'Find your sound, record it and take it all the way to the master.', items:'Beat production, vocal recording, mixing and mastering.'},
  {id:'video', name:'Video & film', intro:'Take your story from the first shot to the final cut.', items:'Music videos, branded films, documentaries, event coverage and post-production.'},
  {id:'photo', name:'Photography', intro:'Get portraits and campaign images with a point of view.', items:'Portraits, products, editorial and event photography.'},
  {id:'podcast', name:'Podcast production', intro:'Sit down, settle in and get the conversation on record.', items:'Staffed recording, multicamera shoots, editing and social clips.'},
  {id:'post', name:'Post-production', items:'Video editing, colour correction, sound cleanup and delivery formats.'},
  {id:'events', name:'Event media', items:'Photography, filming and editing for events. Ask about crew and coverage.'}
];

const packages = [
  ['Camera Basic',100000,200000,'2 people · 1 camera · 2 microphones','1 hour recording','1 edited episode, 2 clips and thumbnail'],
  ['Two-Person',250000,350000,'2 people · 3 cameras · 2 microphones','1 hour recording','1 edited episode, 2 clips and thumbnail'],
  ['Three-Person',275000,450000,'3 people · 4 cameras · 3 microphones','1 hour recording','1 edited episode, 2 clips, thumbnail and description'],
  ['Four-Person',325000,500000,'4 people · 5 cameras · 4 microphones','1 hour recording','1 edited episode, 2 clips, thumbnail, description and chapters'],
  ['Executive',650000,1000000,'Up to 4 people · 5 cameras · 4 microphones','2 hours, creative direction and set styling','1 edited episode, 5 clips, trailer, thumbnail, description and publishing assistance'],
  ['Signature',3500000,5000000,'4 episodes · up to 4 people per episode','Four 2-hour shoots, custom set and strategy','4 edited episodes, 20 clips, trailers, graphics, thumbnails and distribution support']
];

const by = selector => document.querySelector(selector);
const menu = by('#menu');
by('#menu-button').onclick = () => menu.showModal();
menu.querySelectorAll('a,button').forEach(element => { element.onclick = () => menu.close(); });

const scenes = rooms.slice(0,4);
const stage = by('.stage');
const tour = by('#tour');
const stations = by('.stations');
const beat = new Audio('track-1.wav');
beat.loop = true;
beat.volume = .24;
let activeRoom = -1;
let sound = false;
let manualUntil = 0;
let walkTimer;
const marks = [34,47,59,69];
const labels = ['NOW PLAYING','TAKE ONE','PHOTO SESSION','ON THE MIC'];
['walk-1','walk-2','dance-1','dance-2','pose','sit'].forEach(frame => { new Image().src = frame + '.webp'; });
scenes.forEach((room,index) => {
  const tab = document.createElement('button');
  tab.textContent = room.name;
  tab.onclick = () => {
    const extent = tour.offsetHeight - tour.querySelector('.sticky').offsetHeight;
    manualUntil = performance.now() + 1000;
    window.scrollTo({top:window.scrollY + tour.getBoundingClientRect().top + extent * index / 4, behavior:'instant'});
    setRoom(index);
  };
  stations.append(tab);
});
function updateSound(){
  beat.pause();
  if(sound && activeRoom === 0 && tour.getBoundingClientRect().bottom > 0 && tour.getBoundingClientRect().top < innerHeight * .55){
    beat.play().catch(() => {});
  }
}
function setRoom(index){
  if(index === activeRoom) return;
  const room = scenes[index];
  activeRoom = index;
  stations.querySelectorAll('button').forEach((tab,i) => tab.setAttribute('aria-pressed',i === index));
  stage.classList.remove('walking');
  void stage.offsetWidth;
  if(activeRoom >= 0 && index !== 0) stage.classList.add('walking');
  clearTimeout(walkTimer);
  walkTimer = setTimeout(() => stage.classList.remove('walking'),650);
  stage.dataset.room = room.id;
  stage.style.setProperty('--performer-x', marks[index] + '%');
  stage.style.setProperty('--wall-shift', (-92 * index) + 'px');
  by('#tour').style.setProperty('--progress', (25 * (index + 1)) + '%');
  by('#tour-count').textContent = (index + 1) + ' / ' + scenes.length;
  by('#scene-label').textContent = labels[index];
  const activeTab = stations.children[index];
  if(activeTab.offsetLeft < stations.scrollLeft || activeTab.offsetLeft + activeTab.offsetWidth > stations.scrollLeft + stations.clientWidth){
    stations.scrollLeft = activeTab.offsetLeft - stations.firstElementChild.offsetLeft;
  }
  by('#room-type').textContent = ['RECORDING','FILM SET','PHOTO SET','PODCAST SET'][index];
  by('#room-title').textContent = room.name;
  by('#room-copy').textContent = room.intro;
  by('#room-link').href = '#service-' + room.id;
  const prop = by('.prop');
  prop.replaceChildren();
  if(index === 1){
    const video = document.createElement('video');
    video.src = 'video-demo.mp4';
    video.poster = 'video.webp';
    video.muted = true;
    video.autoplay = true;
    video.loop = true;
    video.playsInline = true;
    prop.append(video);
  }
  if(index > 1){
    const image = new Image();
    image.src = room.id + '.webp';
    image.alt = '';
    prop.append(image);
  }
  updateSound();
}
setRoom(0);
window.addEventListener('scroll', () => {
  const top = tour.getBoundingClientRect().top;
  const extent = tour.offsetHeight - tour.querySelector('.sticky').offsetHeight;
  if(performance.now() > manualUntil && top <= 0 && top >= -extent) setRoom(Math.min(3,Math.floor(-top / extent * 4)));
  if(top > innerHeight * .55 || tour.getBoundingClientRect().bottom < 0) beat.pause();
  else if(beat.paused && sound && activeRoom === 0) updateSound();
}, {passive:true});
by('#sound').onclick = event => {
  sound = !sound;
  event.currentTarget.setAttribute('aria-pressed',sound);
  event.currentTarget.textContent = sound ? 'Sound on' : 'Sound off';
  updateSound();
};

const form = by('#enquiry');
const catalog = by('#catalog');
by('#service-options').innerHTML = '<option value="">Choose a service</option>' + rooms.map(room => '<option>'+room.name+'</option>').join('');
catalog.innerHTML = rooms.map(room => `<details id="service-${room.id}" data-search="${(room.name+' '+room.items).toLowerCase()}"><summary>${room.name}</summary><p>${room.items}</p><a class="pill" href="${room.id==='podcast'?'#pricing':'#book'}" ${room.id==='podcast'?'':'data-mode="Custom quote" data-service="'+room.name+'"'}>${room.id==='podcast'?'Compare podcast packages':'Request a quote'}</a></details>`).join('');
by('#room-link').onclick = () => {
  by('#service-search').value = '';
  by('#service-search').dispatchEvent(new Event('input'));
  by('#service-'+scenes[activeRoom].id).open = true;
};
by('#service-search').oninput = event => {
  const query = event.target.value.trim().toLowerCase();
  let visible = 0;
  catalog.querySelectorAll('details').forEach(item => {
    item.hidden = !item.dataset.search.includes(query);
    if(!item.hidden) visible++;
  });
  by('#no-results').hidden = visible > 0;
};

const naira = value => '₦'+value.toLocaleString('en-NG');
function renderPackages(edited){
  by('#packages').innerHTML = packages.map(([name,raw,full,setup,length,deliver]) =>
    `<article class="package"><h3>${name}</h3><strong>${naira(edited?full:raw)}</strong><p>Per package</p><ul><li>${setup}</li><li>${length}</li><li>Camera operator and audio engineer</li><li>${edited?deliver:'Original video and audio files'}</li></ul><a class="pill ${edited?'orangefill':'black'}" href="#book" data-mode="Booking enquiry" data-service="Podcast production" data-package="${name} · ${edited?'with editing':'recording only'}">Enquire about this package</a></article>`).join('');
}
renderPackages(false);
document.querySelectorAll('[data-edited]').forEach(toggle => {
  toggle.onclick = () => {
    document.querySelectorAll('[data-edited]').forEach(button => button.setAttribute('aria-pressed',button === toggle));
    renderPackages(toggle.dataset.edited === 'true');
  };
});

const filters = by('#filters');
function renderProjects(filter){
  by('#projects').innerHTML = scenes.filter(room => filter==='all' || room.id===filter).map((room,i) =>
    `<article style="--top:${16+i*13}px"><div><p class="cap">PORTFOLIO CATEGORY</p><h3>${room.name}</h3><p>${room.intro}</p><a class="pill" href="${room.id==='music'?'#listen':'https://www.instagram.com/geniusstudiosng/'}">${room.id==='music'?'Visit the listening room':'Find us on Instagram'}</a></div><img src="${room.id}.webp" alt="Illustration for ${room.name.toLowerCase()}" loading="lazy"></article>`).join('');
}
[{id:'all',name:'All'},...scenes].forEach(room => {
  const button = document.createElement('button');
  button.textContent = room.name;
  button.setAttribute('aria-pressed',room.id==='all');
  button.onclick = () => {
    filters.querySelectorAll('button').forEach(tab => tab.setAttribute('aria-pressed',tab===button));
    renderProjects(room.id);
  };
  filters.append(button);
});
renderProjects('all');

document.querySelectorAll('[data-shift]').forEach(button => {
  button.onclick = () => by('.statstrip').scrollBy({left:Number(button.dataset.shift)*by('.statstrip article').offsetWidth,behavior:'smooth'});
});
const counters = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting}) => {
  if(!isIntersecting) return;
  counters.unobserve(target);
  const total = Number(target.dataset.total);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ target.textContent=total.toLocaleString(); return; }
  const start = performance.now();
  function tick(now){
    const progress = Math.min(1,(now-start)/800);
    target.textContent = Math.round(total*(1-(1-progress)**3)).toLocaleString();
    if(progress<1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}));
document.querySelectorAll('.statstrip [data-total]').forEach(counter => counters.observe(counter));

document.addEventListener('click',event => {
  const link = event.target.closest('[data-mode]');
  if(!link) return;
  form.elements.Type.value = link.dataset.mode;
  if(link.dataset.service) form.elements.Service.value = link.dataset.service;
  if(link.dataset.package) form.elements.Brief.value = 'Package: '+ link.dataset.package+'\n';
});
form.onsubmit = event => {
  event.preventDefault();
  by('#message').value = 'Hello Genius Studios!\n\n'+Array.from(new FormData(form)).filter(([,value])=>value.trim()).map(([name,value])=>name+': '+value.trim()).join('\n');
  by('#enquiry-result').hidden = false;
  by('#message').focus();
  by('#form-status').textContent = 'Your enquiry is ready to copy and send.';
};
by('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(by('#message').value);
    by('#form-status').textContent = 'Copied. Open Instagram messages to send your enquiry.';
  } catch {
    by('#message').select();
    by('#form-status').textContent = 'Select and copy the message to send it in Instagram.';
  }
};
