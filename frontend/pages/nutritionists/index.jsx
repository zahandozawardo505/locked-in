import { useEffect, useRef } from 'react';
import '../../css/pages/react-nutritionists.css';
import initializeInline from '../../js/pages/nutritionists-page.js';
export default function Nutritionists() {
  const actions = useRef({});
  useEffect(() => {
    actions.current = initializeInline();
  }, []);
  return <div className="page-nutritionists ">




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
          }}></i>
<span style={{
            "color": "var(--color-primary)",
            "fontSize": "var(--fs-sm)"
          }}>{"Nutritionists"}</span>
</div>
<h1 className="page-title">{"\n        Find Your "}<span>{"Nutritionist"}</span>
</h1>
<p className="page-subtitle">{"95+ certified dietitians and sports nutrition experts ready to transform your diet."}</p>
<div className="stats-strip">
<div className="stat-pill">
<div className="stat-pill-icon"><i className="bi bi-patch-check-fill"></i></div>
<div>
<div className="stat-pill-val">{"95+"}</div>
<div className="stat-pill-lbl">{"Verified Nutritionists"}</div>
</div>
</div>
<div className="stat-pill">
<div className="stat-pill-icon"><i className="bi bi-star-fill" style={{
                "color": "#ffd740"
              }}></i></div>
<div>
<div className="stat-pill-val">{"4.8"}</div>
<div className="stat-pill-lbl">{"Average Rating"}</div>
</div>
</div>
<div className="stat-pill">
<div className="stat-pill-icon"><i className="bi bi-people-fill"></i></div>
<div>
<div className="stat-pill-val">{"8,200+"}</div>
<div className="stat-pill-lbl">{"Plans Delivered"}</div>
</div>
</div>
</div>
</div>
</div>

<main className="container py-4 pb-5">

<div className="filter-bar fade-in-up">
<div className="search-wrap">
<i className="bi bi-search"></i>
<input type="text" id="nutri-search" placeholder="Search nutritionists by name or specialty..." aria-label="Search nutritionists" />
</div>
<button className="filter-chip active" data-filter="all" id="filter-all">{"All"}</button>
<button className="filter-chip" data-filter="sports" id="filter-sports">{"Sports Nutrition"}</button>
<button className="filter-chip" data-filter="weight" id="filter-weight">{"Weight Management"}</button>
<button className="filter-chip" data-filter="plant" id="filter-plant">{"Plant-Based"}</button>
<button className="filter-chip" data-filter="performance" id="filter-performance">{"Performance"}</button>
<button className="filter-chip" data-filter="clinical" id="filter-clinical">{"Clinical"}</button>
</div>

<div className="d-flex align-items-center justify-content-between mb-4">
<p style={{
          "color": "var(--color-muted)",
          "fontSize": "var(--fs-sm)",
          "margin": "0"
        }} id="results-count">{"Showing 6 nutritionists"}</p>
<select className="form-select-li" style={{
          "width": "auto"
        }} id="sort-nutri" aria-label="Sort nutritionists">
<option value="rating">{"Sort: Top Rated"}</option>
<option value="price-low">{"Price: Low to High"}</option>
<option value="price-high">{"Price: High to Low"}</option>
<option value="experience">{"Most Experienced"}</option>
</select>
</div>

<div className="row g-4" id="nutri-grid">

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-1" data-specialty="sports" data-price="45" data-rating="4.9">
<div className="nutri-card">
<div className="nutri-card-img">
<img src="/assets/nutritionists/nutri1.jpg" alt="Dr. James Chen" />
<span className="nutri-specialty-badge">{"Sports Nutrition"}</span>
<span className="nutri-rating-badge"><i className="bi bi-star-fill"></i>{" 4.9"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill"></i>{" Verified"}</span>
</div>
<div className="nutri-card-body">
<div className="nutri-name">{"Dr. James Chen"}</div>
<div className="nutri-cred">{"RD, CSSD · 12 years experience · Cairo, EG"}</div>
<div className="nutri-stats-row">
<div className="nutri-stat">
<div className="nutri-stat-val">{"320"}</div>
<div className="nutri-stat-lbl">{"Clients"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"99%"}</div>
<div className="nutri-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"12yr"}</div>
<div className="nutri-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="nutri-tags">
<span className="nutri-tag">{"Macro Planning"}</span>
<span className="nutri-tag">{"Bulk/Cut"}</span>
<span className="nutri-tag">{"Athlete Diets"}</span>
</div>
<div className="nutri-card-footer">
<div className="nutri-price">{"From "}<strong>{"$45"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('james');
                }} id="btn-page-nutri-james">
<i className="bi bi-info-circle"></i>{" Show Info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-2" data-specialty="weight" data-price="40" data-rating="4.8">
<div className="nutri-card">
<div className="nutri-card-img">
<img src="/assets/nutritionists/nutri2.jpg" alt="Emma Clarke" />
<span className="nutri-specialty-badge">{"Weight Management"}</span>
<span className="nutri-rating-badge"><i className="bi bi-star-fill"></i>{" 4.8"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill"></i>{" Verified"}</span>
</div>
<div className="nutri-card-body">
<div className="nutri-name">{"Emma Clarke"}</div>
<div className="nutri-cred">{"RD, CDN · 9 years experience · Alexandria, EG"}</div>
<div className="nutri-stats-row">
<div className="nutri-stat">
<div className="nutri-stat-val">{"256"}</div>
<div className="nutri-stat-lbl">{"Clients"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"97%"}</div>
<div className="nutri-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"9yr"}</div>
<div className="nutri-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="nutri-tags">
<span className="nutri-tag">{"Fat Loss"}</span>
<span className="nutri-tag">{"Meal Prep"}</span>
<span className="nutri-tag">{"Flexible Dieting"}</span>
</div>
<div className="nutri-card-footer">
<div className="nutri-price">{"From "}<strong>{"$40"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('emma');
                }} id="btn-page-nutri-emma">
<i className="bi bi-info-circle"></i>{" Show Info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-3" data-specialty="plant" data-price="38" data-rating="4.7">
<div className="nutri-card">
<div className="nutri-card-img">
<div className="nutri-img-placeholder">
<div className="placeholder-avatar"><i className="bi bi-person-fill"></i></div>
</div>
<span className="nutri-specialty-badge">{"Plant-Based"}</span>
<span className="nutri-rating-badge"><i className="bi bi-star-fill"></i>{" 4.7"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill"></i>{" Verified"}</span>
</div>
<div className="nutri-card-body">
<div className="nutri-name">{"Priya Mehta"}</div>
<div className="nutri-cred">{"MS Nutrition · 7 years experience"}</div>
<div className="nutri-stats-row">
<div className="nutri-stat">
<div className="nutri-stat-val">{"178"}</div>
<div className="nutri-stat-lbl">{"Clients"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"95%"}</div>
<div className="nutri-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"7yr"}</div>
<div className="nutri-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="nutri-tags">
<span className="nutri-tag">{"Vegan Plans"}</span>
<span className="nutri-tag">{"Gut Health"}</span>
<span className="nutri-tag">{"Micronutrients"}</span>
</div>
<div className="nutri-card-footer">
<div className="nutri-price">{"From "}<strong>{"$38"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('priya');
                }} id="btn-page-nutri-priya">
<i className="bi bi-info-circle"></i>{" Show Info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-1" data-specialty="performance" data-price="55" data-rating="4.8">
<div className="nutri-card">
<div className="nutri-card-img">
<div className="nutri-img-placeholder" style={{
                "background": "linear-gradient(135deg,#1a1a2e,#1a2a1e)"
              }}>
<div className="placeholder-avatar" style={{
                  "background": "rgba(255,145,0,0.1)",
                  "borderColor": "var(--color-accent)",
                  "color": "var(--color-accent)"
                }}>
<i className="bi bi-person-fill"></i>
</div>
</div>
<span className="nutri-specialty-badge">{"Athletic Performance"}</span>
<span className="nutri-rating-badge"><i className="bi bi-star-fill"></i>{" 4.8"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill"></i>{" Verified"}</span>
</div>
<div className="nutri-card-body">
<div className="nutri-name">{"Alex Novak"}</div>
<div className="nutri-cred">{"PhD Sports Science · 11 years experience"}</div>
<div className="nutri-stats-row">
<div className="nutri-stat">
<div className="nutri-stat-val">{"215"}</div>
<div className="nutri-stat-lbl">{"Clients"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"98%"}</div>
<div className="nutri-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"11yr"}</div>
<div className="nutri-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="nutri-tags">
<span className="nutri-tag">{"Performance"}</span>
<span className="nutri-tag">{"Recovery"}</span>
<span className="nutri-tag">{"Periodization"}</span>
</div>
<div className="nutri-card-footer">
<div className="nutri-price">{"From "}<strong>{"$55"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('alex');
                }} id="btn-page-nutri-alex">
<i className="bi bi-info-circle"></i>{" Show Info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-2" data-specialty="clinical" data-price="60" data-rating="4.9">
<div className="nutri-card">
<div className="nutri-card-img">
<div className="nutri-img-placeholder" style={{
                "background": "linear-gradient(135deg,#1a1a2e,#2a1a3e)"
              }}>
<div className="placeholder-avatar" style={{
                  "background": "rgba(64,196,255,0.1)",
                  "borderColor": "var(--color-info)",
                  "color": "var(--color-info)"
                }}>
<i className="bi bi-person-fill"></i>
</div>
</div>
<span className="nutri-specialty-badge">{"Clinical Nutrition"}</span>
<span className="nutri-rating-badge"><i className="bi bi-star-fill"></i>{" 4.9"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill"></i>{" Verified"}</span>
</div>
<div className="nutri-card-body">
<div className="nutri-name">{"Dr. Sara Hassan"}</div>
<div className="nutri-cred">{"MD, Registered Dietitian · 14 years experience"}</div>
<div className="nutri-stats-row">
<div className="nutri-stat">
<div className="nutri-stat-val">{"410"}</div>
<div className="nutri-stat-lbl">{"Clients"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"99%"}</div>
<div className="nutri-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"14yr"}</div>
<div className="nutri-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="nutri-tags">
<span className="nutri-tag">{"Metabolic Health"}</span>
<span className="nutri-tag">{"Diabetes"}</span>
<span className="nutri-tag">{"Hormones"}</span>
</div>
<div className="nutri-card-footer">
<div className="nutri-price">{"From "}<strong>{"$60"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('sara');
                }} id="btn-page-nutri-sara">
<i className="bi bi-info-circle"></i>{" Show Info\n              "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-4 fade-in-up fade-in-up-delay-3" data-specialty="weight" data-price="35" data-rating="4.6">
<div className="nutri-card">
<div className="nutri-card-img">
<div className="nutri-img-placeholder" style={{
                "background": "linear-gradient(135deg,#1e1a2e,#2e2a1e)"
              }}>
<div className="placeholder-avatar" style={{
                  "background": "rgba(255,215,64,0.1)",
                  "borderColor": "var(--color-warning)",
                  "color": "var(--color-warning)"
                }}>
<i className="bi bi-person-fill"></i>
</div>
</div>
<span className="nutri-specialty-badge">{"Lifestyle & Wellness"}</span>
<span className="nutri-rating-badge"><i className="bi bi-star-fill"></i>{" 4.6"}</span>
<span className="verified-badge"><i className="bi bi-patch-check-fill"></i>{" Verified"}</span>
</div>
<div className="nutri-card-body">
<div className="nutri-name">{"Nour Abdallah"}</div>
<div className="nutri-cred">{"BSc Nutrition · 5 years experience"}</div>
<div className="nutri-stats-row">
<div className="nutri-stat">
<div className="nutri-stat-val">{"142"}</div>
<div className="nutri-stat-lbl">{"Clients"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"94%"}</div>
<div className="nutri-stat-lbl">{"Satisfaction"}</div>
</div>
<div className="nutri-stat">
<div className="nutri-stat-val">{"5yr"}</div>
<div className="nutri-stat-lbl">{"Experience"}</div>
</div>
</div>
<div className="nutri-tags">
<span className="nutri-tag">{"Habit Coaching"}</span>
<span className="nutri-tag">{"Mindful Eating"}</span>
<span className="nutri-tag">{"Budget Meals"}</span>
</div>
<div className="nutri-card-footer">
<div className="nutri-price">{"From "}<strong>{"$35"}</strong><span style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)"
                  }}>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                  actions.current.openModal('nour');
                }} id="btn-page-nutri-nour">
<i className="bi bi-info-circle"></i>{" Show Info\n              "}</button>
</div>
</div>
</div>
</div>
</div>
</main>






<div className="modal fade modal-li" id="nutriModal" tabIndex="-1" aria-labelledby="nutriModalLabel" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered modal-lg">
<div className="modal-content">
<div className="modal-header">
<h5 className="modal-title" id="nutriModalLabel">{"Nutritionist Profile"}</h5>
<button type="button" className="btn-close" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body" id="nutriModalBody"></div>
</div>
</div>
</div>



    </div>;
}
