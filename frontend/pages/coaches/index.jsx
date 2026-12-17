import { useEffect, useRef } from 'react';
import ProfessionalDirectory from '../../components/ProfessionalDirectory.jsx';
import '../../css/pages/react-coaches.css';
import initializeInline from '../../js/pages/coaches-page.js';
export default function Coaches() {
  const actions = useRef({});
  useEffect(() => {
    actions.current = initializeInline();
  }, []);
  return <div className="page-coaches ">




<div className="page-hero">
<div className="page-hero-glow"></div>
<div className="container position-relative">
<div className="d-flex align-items-center gap-2 mb-3">
<a href="/" style={{
            "color": "var(--color-muted)",
            "fontSize": "var(--fs-sm)"
          }}>{"Home"}</a>
<i className="bi bi-chevron-right" style={{
            "color": "var(--color-muted)",
            "fontSize": "0.7rem"
          }} aria-hidden="true"></i>
<span style={{
            "color": "var(--color-primary)",
            "fontSize": "var(--fs-sm)"
          }}>{"Coaches"}</span>
</div>
<h1 className="page-title">{"\n        Find your "}<span>{"coach"}</span>
</h1>
<p className="page-subtitle">{"Certified coaches for strength, powerlifting, combat and mobility. Compare credentials, results and prices."}</p>
</div>
</div>

<main className="container py-4 pb-5">
<ProfessionalDirectory types={['Personal Trainer', 'Dual Specialist']} label="Coaches" />

<div className="filter-bar fade-in-up">
<div className="search-wrap">
<i className="bi bi-search" aria-hidden="true"></i>
<input type="text" id="coach-search" placeholder="Search coaches by name or specialty…" aria-label="Search coaches" />
</div>
<button className="filter-chip active" data-filter="all" id="filter-all">{"All"}</button>
<button className="filter-chip" data-filter="strength" id="filter-strength">{"Strength"}</button>
<button className="filter-chip" data-filter="powerlifting" id="filter-powerlifting">{"Powerlifting"}</button>
<button className="filter-chip" data-filter="combat" id="filter-combat">{"Combat"}</button>
<button className="filter-chip" data-filter="mobility" id="filter-mobility">{"Mobility"}</button>
</div>

<div className="d-flex align-items-center justify-content-between mb-4">
<p style={{
          "color": "var(--color-muted)",
          "fontSize": "var(--fs-sm)",
          "margin": "0"
        }} id="results-count">{"Showing 6 coaches"}</p>
<select className="form-select-li" style={{
          "width": "auto"
        }} id="sort-coaches" aria-label="Sort coaches">
<option value="rating">{"Sort: Top rated"}</option>
<option value="price-low">{"Price: Low to high"}</option>
<option value="price-high">{"Price: High to low"}</option>
<option value="experience">{"Most experienced"}</option>
</select>
</div>

<div className="row g-4" id="coaches-grid">

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-1" data-specialty="strength" data-price="60" data-rating="4.9">
<div className="coach-card">
<div className="coach-card-img">
<img width="1024" height="1024" loading="lazy" decoding="async" src="/assets/coaches/coach1.jpg" alt="Coach Marcus Reid" />
<span className="coach-specialty-badge">{"Strength & hypertrophy"}</span>
<span className="coach-rating-badge"><i className="bi bi-star-fill" aria-hidden="true"></i>{" 4.9"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified"}</span>
</div>
<div className="coach-card-body">
<div className="coach-name">{"Marcus Reid"}</div>
<div className="coach-cred">{"NASM-CPT · 8 years experience · Cairo, EG"}</div>
<div className="coach-stats-row">
<div className="coach-stat">
<div className="coach-stat-val">{"247"}</div>
<div className="coach-stat-lbl">{"Clients"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"98%"}</div>
<div className="coach-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"8yr"}</div>
<div className="coach-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="coach-tags">
<span className="coach-tag">{"Powerlifting"}</span>
<span className="coach-tag">{"Muscle gain"}</span>
<span className="coach-tag">{"Fat loss"}</span>
<span className="coach-tag">{"Body recomp"}</span>
</div>
<div className="coach-card-footer">
<div className="coach-price">{"From "}<strong>{"$60"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('marcus');
                }} id="btn-page-coach-marcus">
<i className="bi bi-info-circle" aria-hidden="true"></i>{" Show info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-2" data-specialty="conditioning" data-price="50" data-rating="4.8">
<div className="coach-card">
<div className="coach-card-img">
<img width="1024" height="1024" loading="lazy" decoding="async" src="/assets/coaches/coach2.jpg" alt="Coach Sarah Lin" />
<span className="coach-specialty-badge">{"Conditioning"}</span>
<span className="coach-rating-badge"><i className="bi bi-star-fill" aria-hidden="true"></i>{" 4.8"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified"}</span>
</div>
<div className="coach-card-body">
<div className="coach-name">{"Sarah Lin"}</div>
<div className="coach-cred">{"ACE-CPT · 6 years experience · Alexandria, EG"}</div>
<div className="coach-stats-row">
<div className="coach-stat">
<div className="coach-stat-val">{"189"}</div>
<div className="coach-stat-lbl">{"Clients"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"96%"}</div>
<div className="coach-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"6yr"}</div>
<div className="coach-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="coach-tags">
<span className="coach-tag">{"Conditioning"}</span>
<span className="coach-tag">{"Cardio"}</span>
<span className="coach-tag">{"Mobility"}</span>
<span className="coach-tag">{"Women's fitness"}</span>
</div>
<div className="coach-card-footer">
<div className="coach-price">{"From "}<strong>{"$50"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('sarah');
                }} id="btn-page-coach-sarah">
<i className="bi bi-info-circle" aria-hidden="true"></i>{" Show info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-3" data-specialty="powerlifting" data-price="75" data-rating="4.7">
<div className="coach-card">
<div className="coach-card-img">
<img width="1024" height="1024" loading="lazy" decoding="async" src="/assets/coaches/coach3.jpg" alt="Coach Jake Torres" />
<span className="coach-specialty-badge">{"Powerlifting elite"}</span>
<span className="coach-rating-badge"><i className="bi bi-star-fill" aria-hidden="true"></i>{" 4.7"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified"}</span>
</div>
<div className="coach-card-body">
<div className="coach-name">{"Jake Torres"}</div>
<div className="coach-cred">{"ISSA-CPT · 10 years experience · Giza, EG"}</div>
<div className="coach-stats-row">
<div className="coach-stat">
<div className="coach-stat-val">{"312"}</div>
<div className="coach-stat-lbl">{"Clients"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"99%"}</div>
<div className="coach-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"10yr"}</div>
<div className="coach-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="coach-tags">
<span className="coach-tag">{"Deadlift"}</span>
<span className="coach-tag">{"Squat"}</span>
<span className="coach-tag">{"Bench"}</span>
<span className="coach-tag">{"Meet prep"}</span>
</div>
<div className="coach-card-footer">
<div className="coach-price">{"From "}<strong>{"$75"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('jake');
                }} id="btn-page-coach-jake">
<i className="bi bi-info-circle" aria-hidden="true"></i>{" Show info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-1" data-specialty="combat" data-price="55" data-rating="4.9">
<div className="coach-card">
<div className="coach-card-img">
<img width="1024" height="1024" loading="lazy" decoding="async" src="/assets/coaches/coach4.jpg" alt="Coach Dre Williams" />
<span className="coach-specialty-badge">{"Combat & cardio"}</span>
<span className="coach-rating-badge"><i className="bi bi-star-fill" aria-hidden="true"></i>{" 4.9"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified"}</span>
</div>
<div className="coach-card-body">
<div className="coach-name">{"Dre Williams"}</div>
<div className="coach-cred">{"Certified Boxing Coach · 7 years experience"}</div>
<div className="coach-stats-row">
<div className="coach-stat">
<div className="coach-stat-val">{"203"}</div>
<div className="coach-stat-lbl">{"Clients"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"97%"}</div>
<div className="coach-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"7yr"}</div>
<div className="coach-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="coach-tags">
<span className="coach-tag">{"Boxing"}</span>
<span className="coach-tag">{"Endurance"}</span>
<span className="coach-tag">{"Agility"}</span>
<span className="coach-tag">{"Fat loss"}</span>
</div>
<div className="coach-card-footer">
<div className="coach-price">{"From "}<strong>{"$55"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('dre');
                }} id="btn-page-coach-dre">
<i className="bi bi-info-circle" aria-hidden="true"></i>{" Show info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-2" data-specialty="mobility" data-price="45" data-rating="4.6">
<div className="coach-card">
<div className="coach-card-img">
<div className="coach-img-placeholder">
<div className="placeholder-avatar" aria-hidden="true">LO</div>
</div>
<span className="coach-specialty-badge">{"Mobility & flexibility"}</span>
<span className="coach-rating-badge"><i className="bi bi-star-fill" aria-hidden="true"></i>{" 4.6"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified"}</span>
</div>
<div className="coach-card-body">
<div className="coach-name">{"Leila Osman"}</div>
<div className="coach-cred">{"FMS Specialist · 5 years experience"}</div>
<div className="coach-stats-row">
<div className="coach-stat">
<div className="coach-stat-val">{"134"}</div>
<div className="coach-stat-lbl">{"Clients"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"95%"}</div>
<div className="coach-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"5yr"}</div>
<div className="coach-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="coach-tags">
<span className="coach-tag">{"Mobility"}</span>
<span className="coach-tag">{"Yoga"}</span>
<span className="coach-tag">{"Injury recovery"}</span>
</div>
<div className="coach-card-footer">
<div className="coach-price">{"From "}<strong>{"$45"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('leila');
                }} id="btn-page-coach-leila">
<i className="bi bi-info-circle" aria-hidden="true"></i>{" Show info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-3" data-specialty="strength" data-price="65" data-rating="4.8">
<div className="coach-card">
<div className="coach-card-img">
<div className="coach-img-placeholder">
<div className="placeholder-avatar" aria-hidden="true">OK</div>
</div>
<span className="coach-specialty-badge">{"Olympic lifting"}</span>
<span className="coach-rating-badge"><i className="bi bi-star-fill" aria-hidden="true"></i>{" 4.8"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" Verified"}</span>
</div>
<div className="coach-card-body">
<div className="coach-name">{"Omar Khalil"}</div>
<div className="coach-cred">{"USA Weightlifting L2 · 9 years experience"}</div>
<div className="coach-stats-row">
<div className="coach-stat">
<div className="coach-stat-val">{"178"}</div>
<div className="coach-stat-lbl">{"Clients"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"97%"}</div>
<div className="coach-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="coach-stat">
<div className="coach-stat-val">{"9yr"}</div>
<div className="coach-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="coach-tags">
<span className="coach-tag">{"Clean & jerk"}</span>
<span className="coach-tag">{"Snatch"}</span>
<span className="coach-tag">{"Explosive power"}</span>
</div>
<div className="coach-card-footer">
<div className="coach-price">{"From "}<strong>{"$65"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('omar');
                }} id="btn-page-coach-omar">
<i className="bi bi-info-circle" aria-hidden="true"></i>{" Show info\n              "}</button>
</div>
</div>
</div>
</div>
</div>
</main>






<div className="modal fade modal-li" id="coachModal" tabIndex="-1" aria-labelledby="coachModalLabel" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered modal-lg">
<div className="modal-content">
<div className="modal-header">
<h5 className="modal-title" id="coachModalLabel">{"Coach profile"}</h5>
<button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body" id="coachModalBody"></div>
</div>
</div>
</div>



    </div>;
}
