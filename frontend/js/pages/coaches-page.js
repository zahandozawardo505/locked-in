import { initializeDirectory } from './directory-controls.js';

export default function initializePage() {
    initializeDirectory({ gridId: 'coaches-grid', searchId: 'coach-search', sortId: 'sort-coaches', label: 'coaches' });

    /* ── Coach modal data ── */
    const coaches = {
      marcus: { name:'Marcus Reid', title:'NASM-CPT · Strength & Hypertrophy · 8 yrs', img:'/assets/coaches/coach1.jpg',
        about:'Marcus specializes in evidence-based strength programming. He has helped 200+ clients hit new PRs and build sustainable muscle mass through progressive overload principles.',
        plans:[
          { name:'Starter', price:'$60', per:'/mo', features:['1 custom program/mo','Form check videos','Email support'] },
          { name:'Pro', price:'$110', per:'/mo', featured:true, features:['Weekly program updates','Daily check-ins','Nutrition basics','WhatsApp access'] },
          { name:'Elite', price:'$180', per:'/mo', features:['Fully personalized','Unlimited revisions','Nutrition plan','Video calls 2x/mo'] }
        ]},
      sarah: { name:'Sarah Lin', title:'ACE-CPT · Conditioning · 6 yrs', img:'/assets/coaches/coach2.jpg',
        about:'Sarah is a high-energy conditioning coach known for her results-driven HIIT programs and cardio periodization.',
        plans:[
          { name:'Starter', price:'$50', per:'/mo', features:['2 HIIT programs/mo','Video guides','Email support'] },
          { name:'Pro', price:'$90', per:'/mo', featured:true, features:['4 programs/mo','Weekly check-ins','Cardio planning','Chat access'] },
          { name:'Elite', price:'$150', per:'/mo', features:['Unlimited programs','Daily coaching','Full nutrition','Weekly video calls'] }
        ]},
      jake: { name:'Jake Torres', title:'ISSA-CPT · Powerlifting · 10 yrs', img:'/assets/coaches/coach3.jpg',
        about:'Jake is an elite powerlifting coach with a decade of experience coaching national-level competitors and everyday athletes.',
        plans:[
          { name:'Starter', price:'$75', per:'/mo', features:['Block periodization','Form review','Email support'] },
          { name:'Pro', price:'$130', per:'/mo', featured:true, features:['Competition prep','Weekly adjustments','Peaking protocols','Direct messaging'] },
          { name:'Elite', price:'$200', per:'/mo', features:['Full meet prep','Daily contact','Weight class planning','Weekly video calls'] }
        ]},
      dre: { name:'Dre Williams', title:'Boxing Coach · Combat & Cardio · 7 yrs', img:'/assets/coaches/coach4.jpg',
        about:'Dre combines boxing fundamentals with conditioning science for lean, fight-ready fitness.',
        plans:[
          { name:'Starter', price:'$55', per:'/mo', features:['Boxing fundamentals','Shadow work plans','Video breakdowns'] },
          { name:'Pro', price:'$95', per:'/mo', featured:true, features:['Full fight conditioning','Pad work drills','Endurance blocks','WhatsApp support'] },
          { name:'Elite', price:'$160', per:'/mo', features:['Competition prep','Full sport nutrition','Daily tracking','Weekly sparring review'] }
        ]},
      leila: { name:'Leila Osman', title:'FMS Specialist · Mobility & Flexibility · 5 yrs', img:null,
        about:'Leila helps clients move pain-free and perform better by unlocking mobility and correcting movement patterns.',
        plans:[
          { name:'Starter', price:'$45', per:'/mo', features:['Mobility assessment','Daily stretching plan','Email support'] },
          { name:'Pro', price:'$80', per:'/mo', featured:true, features:['FMS screening','Weekly programs','Injury prevention','Chat support'] },
          { name:'Elite', price:'$130', per:'/mo', features:['Full movement audit','Daily programming','Recovery protocols','Monthly video calls'] }
        ]},
      omar: { name:'Omar Khalil', title:'USA Weightlifting L2 · Olympic Lifting · 9 yrs', img:null,
        about:'Omar is an Olympic lifting specialist who builds explosive power and technical mastery in the snatch and clean & jerk.',
        plans:[
          { name:'Starter', price:'$65', per:'/mo', features:['Technique foundations','Video analysis','Email feedback'] },
          { name:'Pro', price:'$115', per:'/mo', featured:true, features:['Competition blocks','Weekly adjustments','Strength accessories','Direct messaging'] },
          { name:'Elite', price:'$185', per:'/mo', features:['Full meet prep','Daily contact','Nutrition timing','Weekly video calls'] }
        ]}
    };

    function openModal(id) {
      const c = coaches[id];
      document.getElementById('coachModalLabel').textContent = c.name;
      const imgHtml = c.img
        ? `<img src="${c.img}" alt="${c.name}" width="400" height="220" loading="lazy" decoding="async" class="w-100 rounded-3" style="object-fit:cover;height:220px;object-position:top;">`
        : `<div class="w-100 rounded-3 d-flex align-items-center justify-content-center" style="height:220px;background:var(--color-surface-alt);"><i class="bi bi-person-fill" style="font-size:4rem;color:var(--color-muted);"></i></div>`;
      document.getElementById('coachModalBody').innerHTML = `
        <div class="row g-4">
          <div class="col-md-4">
            ${imgHtml}
            <div class="mt-3">
              <div style="font-weight:800;color:var(--color-heading);font-size:var(--fs-md);">${c.name}</div>
              <div style="color:var(--color-muted);font-size:var(--fs-xs);margin-bottom:var(--space-sm);">${c.title}</div>
              <p style="font-size:var(--fs-sm);color:var(--color-text-secondary);">${c.about}</p>
            </div>
          </div>
          <div class="col-md-8">
            <div style="font-size:var(--fs-xs);font-weight:700;color:var(--color-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:var(--space-md);">Available plans</div>
            <div class="row g-3">
              ${c.plans.map((p,i) => `
                <div class="col-md-4">
                  <div class="plan-card ${p.featured ? 'featured' : ''}">
                    <div class="plan-name">${p.name}</div>
                    <div class="plan-price">${p.price}<span>${p.per}</span></div>
                    <hr style="border-color:var(--color-border);margin:8px 0;">
                    ${p.features.map(f => `<div class="plan-feature"><i class="bi bi-check-circle-fill"></i>${f}</div>`).join('')}
                    <button class="btn-li-primary w-100 mt-3" style="justify-content:center;" id="modal-plan-${id}-${i}">Choose ${p.name}</button>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      `;
      // Sample profiles are examples. Real plans are on the profiles of professionals registered on Locked-In.
      document.querySelectorAll('[id^="modal-plan-"]').forEach((button) => {
        button.textContent = 'Sample profile';
        button.addEventListener('click', () => {
          window.showToast?.('This is a sample profile. Subscribe to a professional listed under "on Locked-In" at the top of this page.', 'info');
        });
      });
      new bootstrap.Modal(document.getElementById('coachModal')).show();
    }
  
return { openModal };
}
