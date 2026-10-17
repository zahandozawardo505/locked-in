export default function initializePage() {

    /* ── Filter chips ── */
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const filter = chip.dataset.filter;
        const cards = document.querySelectorAll('#nutri-grid > [data-specialty]');
        let count = 0;
        cards.forEach(card => {
          const show = filter === 'all' || card.dataset.specialty === filter;
          card.style.display = show ? '' : 'none';
          if (show) count++;
        });
        document.getElementById('results-count').textContent = `Showing ${count} nutritionists`;
      });
    });

    /* ── Search ── */
    document.getElementById('nutri-search').addEventListener('input', function() {
      const q = this.value.toLowerCase();
      const cards = document.querySelectorAll('#nutri-grid > div');
      let count = 0;
      cards.forEach(card => {
        const show = card.textContent.toLowerCase().includes(q);
        card.style.display = show ? '' : 'none';
        if (show) count++;
      });
      document.getElementById('results-count').textContent = `Showing ${count} nutritionists`;
    });

    /* ── Nutritionist modal data ── */
    const nutritionists = {
      james: { name:'Dr. James Chen', title:'RD, CSSD · Sports Nutrition · 12 yrs', img:'/assets/nutritionists/nutri1.jpg',
        about:'Dr. Chen specializes in sport-specific nutrition for competitive athletes. He provides evidence-based macro planning, nutrient timing, and supplementation guidance.',
        plans:[
          { name:'Basic', price:'$45', per:'/mo', features:['Custom macro targets','Meal timing guide','Email Q&A'] },
          { name:'Standard', price:'$80', per:'/mo', featured:true, features:['Full meal plan','Weekly adjustments','Supplement review','Chat support'] },
          { name:'Premium', price:'$140', per:'/mo', features:['Competition nutrition','Daily tracking review','Blood work guidance','Monthly video call'] }
        ]},
      emma: { name:'Emma Clarke', title:'RD, CDN · Weight Management · 9 yrs', img:'/assets/nutritionists/nutri2.jpg',
        about:'Emma helps clients achieve sustainable fat loss through flexible dieting and habit-based coaching. No rigid rules — just real results.',
        plans:[
          { name:'Basic', price:'$40', per:'/mo', features:['Calorie & macro setup','Food swap list','Email support'] },
          { name:'Standard', price:'$70', per:'/mo', featured:true, features:['7-day meal plans','Bi-weekly check-ins','Habit tracking','Messaging access'] },
          { name:'Premium', price:'$120', per:'/mo', features:['Fully flexible plan','Daily check-ins','Restaurant guide','Video consultations'] }
        ]},
      priya: { name:'Priya Mehta', title:'MS Nutrition · Plant-Based · 7 yrs', img:null,
        about:'Priya is a plant-based nutrition specialist proving vegan diets can fuel elite performance. She combines gut health science with performance nutrition principles.',
        plans:[
          { name:'Basic', price:'$38', per:'/mo', features:['Plant-based macros','Recipe database','Email support'] },
          { name:'Standard', price:'$65', per:'/mo', featured:true, features:['Custom vegan plans','Gut health protocol','Weekly adjustments','Chat support'] },
          { name:'Premium', price:'$110', per:'/mo', features:['Complete overhaul','Micronutrient audit','Supplement stack','Monthly calls'] }
        ]},
      alex: { name:'Alex Novak', title:'PhD Sports Science · Athletic Performance · 11 yrs', img:null,
        about:'Dr. Novak bridges the gap between sports science research and real-world nutrition. He works with competitive athletes on performance, recovery, and body composition.',
        plans:[
          { name:'Basic', price:'$55', per:'/mo', features:['Performance macros','Periodized nutrition','Email Q&A'] },
          { name:'Standard', price:'$95', per:'/mo', featured:true, features:['Full periodization','Recovery nutrition','Lab result review','Direct messaging'] },
          { name:'Premium', price:'$160', per:'/mo', features:['Elite athlete protocol','Daily monitoring','Research-based stacks','Weekly video call'] }
        ]},
      sara: { name:'Dr. Sara Hassan', title:'MD, RD · Clinical Nutrition · 14 yrs', img:null,
        about:'Dr. Hassan is a clinical nutrition expert specializing in metabolic health, hormonal balance, and disease-specific dietary interventions.',
        plans:[
          { name:'Basic', price:'$60', per:'/mo', features:['Health assessment','Therapeutic diet plan','Email Q&A'] },
          { name:'Standard', price:'$100', per:'/mo', featured:true, features:['Personalized protocol','Lab panel review','Bi-weekly check-ins','Priority messaging'] },
          { name:'Premium', price:'$170', per:'/mo', features:['Comprehensive care','Weekly monitoring','Supplement optimization','Monthly video consultations'] }
        ]},
      nour: { name:'Nour Abdallah', title:'BSc Nutrition · Lifestyle & Wellness · 5 yrs', img:null,
        about:'Nour makes healthy eating simple and sustainable with habit-based coaching, mindful eating practices, and budget-friendly meal planning.',
        plans:[
          { name:'Basic', price:'$35', per:'/mo', features:['Habit audit','Simple meal guide','Email support'] },
          { name:'Standard', price:'$60', per:'/mo', featured:true, features:['Custom meal plans','Weekly check-ins','Mindful eating guide','Chat access'] },
          { name:'Premium', price:'$95', per:'/mo', features:['Full lifestyle plan','Daily accountability','Grocery lists','Monthly calls'] }
        ]}
    };

    function openModal(id) {
      const n = nutritionists[id];
      document.getElementById('nutriModalLabel').textContent = n.name;
      const imgHtml = n.img
        ? `<img src="${n.img}" alt="${n.name}" class="w-100 rounded-3" style="object-fit:cover;height:220px;object-position:top;">`
        : `<div class="w-100 rounded-3 d-flex align-items-center justify-content-center" style="height:220px;background:var(--color-surface-alt);"><i class="bi bi-person-fill" style="font-size:4rem;color:var(--color-muted);"></i></div>`;
      document.getElementById('nutriModalBody').innerHTML = `
        <div class="row g-4">
          <div class="col-md-4">
            ${imgHtml}
            <div class="mt-3">
              <div style="font-weight:800;color:var(--color-heading);font-size:var(--fs-md);">${n.name}</div>
              <div style="color:var(--color-muted);font-size:var(--fs-xs);margin-bottom:var(--space-sm);">${n.title}</div>
              <p style="font-size:var(--fs-sm);color:var(--color-text-secondary);">${n.about}</p>
            </div>
          </div>
          <div class="col-md-8">
            <div style="font-size:var(--fs-xs);font-weight:700;color:var(--color-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:var(--space-md);">Available Plans</div>
            <div class="row g-3">
              ${n.plans.map((p,i) => `
                <div class="col-md-4">
                  <div class="plan-card ${p.featured ? 'featured' : ''}">
                    <div class="plan-name">${p.name}</div>
                    <div class="plan-price">${p.price}<span>${p.per}</span></div>
                    <hr style="border-color:var(--color-border);margin:8px 0;">
                    ${p.features.map(f => `<div class="plan-feature"><i class="bi bi-check-circle-fill"></i>${f}</div>`).join('')}
                    <button class="btn-li-primary w-100 mt-3" style="justify-content:center;" id="modal-nutri-plan-${id}-${i}">Choose ${p.name}</button>
                  </div>
                </div>`).join('')}
            </div>
          </div>
        </div>
      `;
      new bootstrap.Modal(document.getElementById('nutriModal')).show();
    }
  
return { openModal };
}
