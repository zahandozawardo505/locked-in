export default function initializePage() {

    /* ── Coach Modal Data ── */
    const coaches = {
      marcus: {
        name: 'Marcus Reid', title: 'NASM-CPT · Strength & Hypertrophy · 8 yrs',
        img: '/assets/coaches/coach1.jpg',
        about: 'Marcus specializes in evidence-based strength programming. He has helped 200+ clients hit new PRs and build sustainable muscle mass through progressive overload principles.',
        plans: [
          { name: 'Starter', price: '$60', per: '/mo', features: ['1 custom program/mo', 'Form check videos', 'Email support'] },
          { name: 'Pro', price: '$110', per: '/mo', featured: true, features: ['Weekly program updates', 'Daily check-ins', 'Nutrition basics', 'WhatsApp access'] },
          { name: 'Elite', price: '$180', per: '/mo', features: ['Fully personalized', 'Unlimited revisions', 'Nutrition plan', 'Video calls 2x/mo'] }
        ]
      },
      sarah: {
        name: 'Sarah Lin', title: 'ACE-CPT · Conditioning · 6 yrs',
        img: '/assets/coaches/coach2.jpg',
        about: 'Sarah is a high-energy conditioning coach known for her results-driven HIIT programs. She helps clients burn fat while maintaining muscle through smart periodization.',
        plans: [
          { name: 'Starter', price: '$50', per: '/mo', features: ['2 HIIT programs/mo', 'Video guides', 'Email support'] },
          { name: 'Pro', price: '$90', per: '/mo', featured: true, features: ['4 programs/mo', 'Weekly check-ins', 'Cardio planning', 'Chat access'] },
          { name: 'Elite', price: '$150', per: '/mo', features: ['Unlimited programs', 'Daily coaching', 'Full nutrition', 'Weekly video calls'] }
        ]
      },
      jake: {
        name: 'Jake Torres', title: 'ISSA-CPT · Powerlifting · 10 yrs',
        img: '/assets/coaches/coach3.jpg',
        about: 'Jake is an elite powerlifting coach with a decade of experience. He has coached national-level competitors and everyday athletes to reach their strength ceiling.',
        plans: [
          { name: 'Starter', price: '$75', per: '/mo', features: ['Block periodization', 'Form review', 'Email support'] },
          { name: 'Pro', price: '$130', per: '/mo', featured: true, features: ['Competition prep', 'Weekly adjustments', 'Peaking protocols', 'Direct messaging'] },
          { name: 'Elite', price: '$200', per: '/mo', features: ['Full meet prep', 'Daily contact', 'Weight class planning', 'Video calls weekly'] }
        ]
      },
      dre: {
        name: 'Dre Williams', title: 'Boxing Coach · Combat & Cardio · 7 yrs',
        img: '/assets/coaches/coach4.jpg',
        about: 'Dre combines boxing fundamentals with conditioning science. Whether you want to get lean through combat sports or build real fight-ready fitness, Dre delivers.',
        plans: [
          { name: 'Starter', price: '$55', per: '/mo', features: ['Boxing fundamentals', 'Shadow work plans', 'Video breakdowns'] },
          { name: 'Pro', price: '$95', per: '/mo', featured: true, features: ['Full fight conditioning', 'Pad work drills', 'Endurance blocks', 'WhatsApp support'] },
          { name: 'Elite', price: '$160', per: '/mo', features: ['Competition prep', 'Full sport nutrition', 'Daily tracking', 'Weekly sparring review'] }
        ]
      }
    };

    function buildModalPlans(plans) {
      return plans.map(p => `
        <div class="plan-card ${p.featured ? 'featured' : ''}">
          <div class="plan-name">${p.name}</div>
          <div class="plan-price">${p.price}<span>${p.per}</span></div>
          <hr style="border-color:var(--color-border);margin:var(--space-sm) 0;">
          ${p.features.map(f => `<div class="plan-feature"><i class="bi bi-check-circle-fill"></i>${f}</div>`).join('')}
          <button class="btn-li-primary w-100 mt-3" style="justify-content:center;" id="btn-plan-${p.name.toLowerCase()}">Choose plan</button>
        </div>
      `).join('');
    }

    function openCoachModal(id) {
      const c = coaches[id];
      document.getElementById('coachModalLabel').textContent = c.name;
      document.getElementById('coachModalBody').innerHTML = `
        <div class="row g-4">
          <div class="col-md-4">
            <img src="${c.img}" alt="${c.name}" width="400" height="220" loading="lazy" decoding="async" class="w-100 rounded-3" style="object-fit:cover;height:220px;object-position:top;">
            <div class="mt-3">
              <div style="font-weight:700;color:var(--color-heading);font-size:var(--fs-md);">${c.name}</div>
              <div style="color:var(--color-muted);font-size:var(--fs-xs);margin-bottom:var(--space-sm);">${c.title}</div>
              <p style="font-size:var(--fs-sm);color:var(--color-text-secondary);">${c.about}</p>
            </div>
          </div>
          <div class="col-md-8">
            <div style="font-size:var(--fs-sm);font-weight:700;color:var(--color-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:var(--space-md);">Available plans</div>
            <div class="row g-3">${c.plans.map(p => `<div class="col-md-4">${`
              <div class="plan-card ${p.featured ? 'featured' : ''}">
                <div class="plan-name">${p.name}</div>
                <div class="plan-price">${p.price}<span>${p.per}</span></div>
                <hr style="border-color:var(--color-border);margin:var(--space-sm) 0;">
                ${p.features.map(f => `<div class="plan-feature"><i class="bi bi-check-circle-fill"></i>${f}</div>`).join('')}
                <button class="btn-li-primary w-100 mt-3" style="justify-content:center;" id="btn-plan-${p.name.toLowerCase()}-${id}">Choose plan</button>
              </div>`}</div>`).join('')}</div>
          </div>
        </div>
      `;
      new bootstrap.Modal(document.getElementById('coachModal')).show();
    }

    /* ── Nutritionist Modal Data ── */
    const nutritionists = {
      james: {
        name: 'Dr. James Chen', title: 'RD, CSSD · Sports Nutrition · 12 yrs',
        img: '/assets/nutritionists/nutri1.jpg',
        about: 'Dr. Chen specializes in sport-specific nutrition for competitive athletes and fitness enthusiasts. He provides evidence-based macro planning and supplementation guidance.',
        plans: [
          { name: 'Basic', price: '$45', per: '/mo', features: ['Custom macro targets', 'Meal timing guide', 'Email Q&A'] },
          { name: 'Standard', price: '$80', per: '/mo', featured: true, features: ['Full meal plan', 'Weekly adjustments', 'Supplement review', 'Chat support'] },
          { name: 'Premium', price: '$140', per: '/mo', features: ['Competition nutrition', 'Daily tracking review', 'Blood work guidance', 'Monthly video call'] }
        ]
      },
      emma: {
        name: 'Emma Clarke', title: 'RD, CDN · Weight Management · 9 yrs',
        img: '/assets/nutritionists/nutri2.jpg',
        about: 'Emma helps clients reach sustainable fat loss through flexible dieting and habit-based coaching. She focuses on real-life application, not rigid dieting rules.',
        plans: [
          { name: 'Basic', price: '$40', per: '/mo', features: ['Calorie & macro setup', 'Food swap list', 'Email support'] },
          { name: 'Standard', price: '$70', per: '/mo', featured: true, features: ['7-day meal plans', 'Bi-weekly check-ins', 'Habit tracking', 'Messaging access'] },
          { name: 'Premium', price: '$120', per: '/mo', features: ['Fully flexible plan', 'Daily check-ins', 'Restaurant guide', 'Video consultations'] }
        ]
      },
      priya: {
        name: 'Priya Mehta', title: 'MS Nutrition · Plant-Based · 7 yrs',
        img: null,
        about: 'Priya is a plant-based nutrition specialist who proves vegan diets can fuel elite performance. She combines gut health science with performance nutrition.',
        plans: [
          { name: 'Basic', price: '$38', per: '/mo', features: ['Plant-based macros', 'Recipe database', 'Email support'] },
          { name: 'Standard', price: '$65', per: '/mo', featured: true, features: ['Custom vegan plans', 'Gut health protocol', 'Weekly adjustments', 'Chat support'] },
          { name: 'Premium', price: '$110', per: '/mo', features: ['Complete overhaul', 'Micronutrient audit', 'Supplement stack', 'Monthly calls'] }
        ]
      },
      alex: {
        name: 'Alex Novak', title: 'PhD Sports Sci. · Athletic Performance · 11 yrs',
        img: null,
        about: 'Dr. Novak bridges the gap between sports science research and real-world nutrition. He works with competitive athletes on performance, recovery, and body composition.',
        plans: [
          { name: 'Basic', price: '$55', per: '/mo', features: ['Performance macros', 'Periodized nutrition', 'Email Q&A'] },
          { name: 'Standard', price: '$95', per: '/mo', featured: true, features: ['Full periodization', 'Recovery nutrition', 'Lab result review', 'Direct messaging'] },
          { name: 'Premium', price: '$160', per: '/mo', features: ['Elite athlete protocol', 'Daily monitoring', 'Research-based stacks', 'Weekly video call'] }
        ]
      }
    };

    function openNutriModal(id) {
      const n = nutritionists[id];
      document.getElementById('nutriModalLabel').textContent = n.name;
      const imgHtml = n.img
        ? `<img src="${n.img}" alt="${n.name}" width="400" height="220" loading="lazy" decoding="async" class="w-100 rounded-3" style="object-fit:cover;height:220px;object-position:top;">`
        : `<div class="w-100 rounded-3 d-flex align-items-center justify-content-center" style="height:220px;background:var(--color-surface-alt);"><i class="bi bi-person-fill" style="font-size:4rem;color:var(--color-muted);"></i></div>`;
      document.getElementById('nutriModalBody').innerHTML = `
        <div class="row g-4">
          <div class="col-md-4">
            ${imgHtml}
            <div class="mt-3">
              <div style="font-weight:700;color:var(--color-heading);font-size:var(--fs-md);">${n.name}</div>
              <div style="color:var(--color-muted);font-size:var(--fs-xs);margin-bottom:var(--space-sm);">${n.title}</div>
              <p style="font-size:var(--fs-sm);color:var(--color-text-secondary);">${n.about}</p>
            </div>
          </div>
          <div class="col-md-8">
            <div style="font-size:var(--fs-sm);font-weight:700;color:var(--color-muted);text-transform:uppercase;letter-spacing:1px;margin-bottom:var(--space-md);">Available plans</div>
            <div class="row g-3">${n.plans.map(p => `<div class="col-md-4">${`
              <div class="plan-card ${p.featured ? 'featured' : ''}">
                <div class="plan-name">${p.name}</div>
                <div class="plan-price">${p.price}<span>${p.per}</span></div>
                <hr style="border-color:var(--color-border);margin:var(--space-sm) 0;">
                ${p.features.map(f => `<div class="plan-feature"><i class="bi bi-check-circle-fill"></i>${f}</div>`).join('')}
                <button class="btn-li-primary w-100 mt-3" style="justify-content:center;" id="btn-nutri-plan-${p.name.toLowerCase()}-${id}">Choose plan</button>
              </div>`}</div>`).join('')}</div>
          </div>
        </div>
      `;
      new bootstrap.Modal(document.getElementById('nutriModal')).show();
    }
  
return { openCoachModal, openNutriModal };
}
