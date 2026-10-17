import { useEffect, useRef } from 'react';
import '../../css/pages/react-home.css';
import initializeInline from '../../js/pages/home-page.js';
export default function Home() {
  const actions = useRef({});
  useEffect(() => {
    actions.current = initializeInline();
  }, []);
  return <div className="page-home home-page">





<header className="hero-section text-center">
<div className="hero-glow"></div>
<div className="container position-relative">
<div className="hero-tag fade-in-up">
<i className="bi bi-stars"></i>{" Workouts · Nutrition · Coaching\n      "}</div>
<h1 className="hero-title fade-in-up fade-in-up-delay-1">{"\n        Train "}<span className="accent">{"Locked"}</span>{" In.\n      "}</h1>
<p className="hero-subtitle fade-in-up fade-in-up-delay-2">{"\n        Workout plans, nutrition tracking and real coaches in one app. Log every set and watch your records climb.\n      "}</p>
<div className="d-flex justify-content-center gap-3 flex-wrap fade-in-up fade-in-up-delay-3">
<a href="/register" className="btn-li-primary" id="hero-start-btn">
<i className="bi bi-lightning-charge-fill"></i>{" Start Training\n        "}</a>
<a href="/coaches" className="btn-li-outline" id="hero-coach-btn">{"\n          Find a Coach\n        "}</a>
</div>
<div className="hero-pro-cta fade-in-up fade-in-up-delay-3">
  <a href="#" className="btn-hero-pro" id="btn-pro-signup" role="button" onClick={e => e.preventDefault()}>
    <span className="btn-hero-pro-badge"><i className="bi bi-briefcase-fill"></i> For Pros</span>
    <span className="btn-hero-pro-text">Sign Up as a Coach / Nutritionist</span>
    <i className="bi bi-arrow-right btn-hero-pro-arrow"></i>
  </a>
</div>
<div className="hero-stats fade-in-up fade-in-up-delay-4">
<div className="hero-stat-item">
<div className="hero-stat-value">{"2.4K+"}</div>
<div className="hero-stat-label">{"Active Members"}</div>
</div>
<div className="hero-stat-item">
<div className="hero-stat-value">{"180+"}</div>
<div className="hero-stat-label">{"Verified Coaches"}</div>
</div>
<div className="hero-stat-item">
<div className="hero-stat-value">{"95+"}</div>
<div className="hero-stat-label">{"Nutritionists"}</div>
</div>
<div className="hero-stat-item">
<div className="hero-stat-value">{"50K+"}</div>
<div className="hero-stat-label">{"Workouts Logged"}</div>
</div>
</div>
</div>
</header>
<main className="container py-5">

<section className="mb-5" id="coaches">
<div className="section-heading">
<h2><span>{"Top"}</span>{" Coaches This Month"}</h2>
<a href="/coaches" className="show-more-btn" id="coaches-show-more">{"\n          Show More "}<i className="bi bi-arrow-right"></i>
</a>
</div>
<div className="row g-4">

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-1">
<div className="pro-card">
<div className="pro-card-img-wrap">
<img src="/assets/coaches/coach1.jpg" alt="Coach Marcus Reid" />
<span className="pro-card-specialty">{"Strength & Hypertrophy"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.9"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Marcus Reid"}</div>
<div className="pro-card-title">{"NASM-CPT · 8 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Powerlifting"}</span>
<span className="pro-tag">{"Muscle Gain"}</span>
<span className="pro-tag">{"Fat Loss"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$60"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openCoachModal('marcus');
                  }} id="btn-coach-marcus">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-2">
<div className="pro-card">
<div className="pro-card-img-wrap">
<img src="/assets/coaches/coach2.jpg" alt="Coach Sarah Lin" />
<span className="pro-card-specialty">{"HIIT & Conditioning"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.8"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Sarah Lin"}</div>
<div className="pro-card-title">{"ACE-CPT · 6 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"HIIT"}</span>
<span className="pro-tag">{"Cardio"}</span>
<span className="pro-tag">{"Mobility"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$50"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openCoachModal('sarah');
                  }} id="btn-coach-sarah">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-3">
<div className="pro-card">
<div className="pro-card-img-wrap">
<img src="/assets/coaches/coach3.jpg" alt="Coach Jake Torres" />
<span className="pro-card-specialty">{"Powerlifting"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.7"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Jake Torres"}</div>
<div className="pro-card-title">{"ISSA-CPT · 10 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Deadlift"}</span>
<span className="pro-tag">{"Squat"}</span>
<span className="pro-tag">{"Bench"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$75"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openCoachModal('jake');
                  }} id="btn-coach-jake">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-4">
<div className="pro-card">
<div className="pro-card-img-wrap">
<img src="/assets/coaches/coach4.jpg" alt="Coach Dre Williams" />
<span className="pro-card-specialty">{"Combat & Cardio"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.9"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Dre Williams"}</div>
<div className="pro-card-title">{"Boxing Coach · 7 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Boxing"}</span>
<span className="pro-tag">{"Endurance"}</span>
<span className="pro-tag">{"Agility"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$55"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openCoachModal('dre');
                  }} id="btn-coach-dre">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>
</div>
</section>

<section className="mb-5" id="nutritionists">
<div className="section-heading">
<h2><span>{"Top"}</span>{" Nutritionists This Month"}</h2>
<a href="/nutritionists" className="show-more-btn" id="nutritionists-show-more">{"\n          Show More "}<i className="bi bi-arrow-right"></i>
</a>
</div>
<div className="row g-4">

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-1">
<div className="pro-card">
<div className="pro-card-img-wrap">
<img src="/assets/nutritionists/nutri1.jpg" alt="Dr. James Chen" style={{
                  "objectPosition": "center top"
                }} />
<span className="pro-card-specialty">{"Sports Nutrition"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.9"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Dr. James Chen"}</div>
<div className="pro-card-title">{"RD, CSSD · 12 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Macro Planning"}</span>
<span className="pro-tag">{"Bulk/Cut"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$45"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openNutriModal('james');
                  }} id="btn-nutri-james">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-2">
<div className="pro-card">
<div className="pro-card-img-wrap">
<img src="/assets/nutritionists/nutri2.jpg" alt="Emma Clarke" style={{
                  "objectPosition": "center top"
                }} />
<span className="pro-card-specialty">{"Weight Management"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.8"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Emma Clarke"}</div>
<div className="pro-card-title">{"RD, CDN · 9 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Fat Loss"}</span>
<span className="pro-tag">{"Meal Prep"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$40"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openNutriModal('emma');
                  }} id="btn-nutri-emma">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-3">
<div className="pro-card">
<div className="pro-card-img-wrap" style={{
                "background": "linear-gradient(135deg, #222240, #2a2a4a)",
                "display": "flex",
                "alignItems": "center",
                "justifyContent": "center"
              }}>
<div style={{
                  "textAlign": "center"
                }}>
<div style={{
                    "width": "90px",
                    "height": "90px",
                    "borderRadius": "50%",
                    "background": "var(--color-primary-soft)",
                    "border": "3px solid var(--color-primary)",
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center",
                    "margin": "0 auto",
                    "fontSize": "2rem",
                    "color": "var(--color-primary)"
                  }}>
<i className="bi bi-person-fill"></i>
</div>
<div style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)",
                    "marginTop": "8px"
                  }}>{"Verified Pro"}</div>
</div>
<span className="pro-card-specialty">{"Plant-Based"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.7"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Priya Mehta"}</div>
<div className="pro-card-title">{"MS Nutrition · 7 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Vegan Plans"}</span>
<span className="pro-tag">{"Gut Health"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$38"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openNutriModal('priya');
                  }} id="btn-nutri-priya">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>

<div className="col-md-6 col-lg-3 fade-in-up fade-in-up-delay-4">
<div className="pro-card">
<div className="pro-card-img-wrap" style={{
                "background": "linear-gradient(135deg, #222240, #2a2a4a)",
                "display": "flex",
                "alignItems": "center",
                "justifyContent": "center"
              }}>
<div style={{
                  "textAlign": "center"
                }}>
<div style={{
                    "width": "90px",
                    "height": "90px",
                    "borderRadius": "50%",
                    "background": "rgba(255,145,0,0.12)",
                    "border": "3px solid var(--color-accent)",
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center",
                    "margin": "0 auto",
                    "fontSize": "2rem",
                    "color": "var(--color-accent)"
                  }}>
<i className="bi bi-person-fill"></i>
</div>
<div style={{
                    "color": "var(--color-muted)",
                    "fontSize": "var(--fs-xs)",
                    "marginTop": "8px"
                  }}>{"Verified Pro"}</div>
</div>
<span className="pro-card-specialty">{"Athletic Performance"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.8"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Alex Novak"}</div>
<div className="pro-card-title">{"PhD Sports Sci. · 11 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Performance"}</span>
<span className="pro-tag">{"Recovery"}</span>
</div>
<div className="pro-card-footer">
<div className="pro-card-price">{"From "}<strong>{"$55"}</strong><span>{"/mo"}</span></div>
<button className="btn-show-info" onClick={event => {
                    actions.current.openNutriModal('alex');
                  }} id="btn-nutri-alex">
<i className="bi bi-info-circle"></i>{" Show Info\n                "}</button>
</div>
</div>
</div>
</div>
</div>
</section>

<section className="mb-5" id="community">
<div className="section-heading d-flex align-items-center justify-content-between flex-wrap gap-2">
<h2><span>{"Community"}</span>{" Posts & Stories"}</h2>
<a href="/community/posts" className="btn btn-outline-primary btn-sm rounded-pill px-3">{"\n          Explore All Posts "}<i className="bi bi-arrow-right ms-1"></i>
</a>
</div>
<div className="card bg-dark border-secondary p-4 rounded-4" style={{
          "background": "linear-gradient(135deg, rgba(26,26,46,0.9), rgba(15,15,30,0.95))",
          "borderColor": "rgba(255,255,255,0.08)"
        }}>
<div className="row g-4 align-items-center">
<div className="col-lg-7">
<div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3" style={{
                "background": "rgba(0,230,118,0.1)",
                "border": "1px solid rgba(0,230,118,0.25)",
                "color": "var(--color-primary)",
                "fontSize": "0.8rem",
                "fontWeight": "600"
              }}>
<i className="bi bi-fire"></i>{" Live Fitness Community\n            "}</div>
<h3 className="fw-bold mb-3" style={{
                "color": "var(--color-heading)",
                "fontSize": "1.75rem"
              }}>{"Connect, Share & Stay Accountable"}</h3>
<p className="text-secondary mb-4" style={{
                "lineHeight": "1.6"
              }}>{"\n              Join thousands of dedicated athletes and everyday fitness enthusiasts. Browse authentic workouts, high-protein recipes, PR celebrations, poll questions, and expert coaching tips in our dedicated community feed.\n            "}</p>
<div className="d-flex flex-wrap gap-3">
<a href="/community/posts" className="btn btn-success fw-semibold px-4 py-2 rounded-pill">
<i className="bi bi-chat-square-dots-fill me-2"></i>{"Open Community Posts\n              "}</a>
<a href="/community" className="btn btn-outline-light fw-medium px-3 py-2 rounded-pill">
<i className="bi bi-pencil-square me-2"></i>{"Create a Post\n              "}</a>
</div>
</div>
<div className="col-lg-5">
<div className="row g-3">
<div className="col-6">
<div className="p-3 rounded-3" style={{
                    "background": "rgba(255,255,255,0.03)",
                    "border": "1px solid rgba(255,255,255,0.06)"
                  }}>
<div className="fs-4 fw-bold text-success mb-1">{"12.4K+"}</div>
<div className="small text-secondary">{"Active Members"}</div>
</div>
</div>
<div className="col-6">
<div className="p-3 rounded-3" style={{
                    "background": "rgba(255,255,255,0.03)",
                    "border": "1px solid rgba(255,255,255,0.06)"
                  }}>
<div className="fs-4 fw-bold text-warning mb-1">{"12+"}</div>
<div className="small text-secondary">{"Featured Stories"}</div>
</div>
</div>
<div className="col-6">
<div className="p-3 rounded-3" style={{
                    "background": "rgba(255,255,255,0.03)",
                    "border": "1px solid rgba(255,255,255,0.06)"
                  }}>
<div className="fs-4 fw-bold text-info mb-1">{"6"}</div>
<div className="small text-secondary">{"Post Categories"}</div>
</div>
</div>
<div className="col-6">
<div className="p-3 rounded-3" style={{
                    "background": "rgba(255,255,255,0.03)",
                    "border": "1px solid rgba(255,255,255,0.06)"
                  }}>
<div className="fs-4 fw-bold text-primary mb-1">{"100%"}</div>
<div className="small text-secondary">{"Supportive Vibes"}</div>
</div>
</div>
</div>
</div>
</div>
</div>
</section>

<section className="mb-5" id="cta-section">
<div className="cta-banner">
<div>
<h2>{"Ready to Lock In?"}</h2>
<p>{"Join thousands training smarter every day."}</p>
</div>
<a href="/register" className="btn-cta-dark text-decoration-none" id="cta-start-btn">{"\n          Start Training "}<i className="bi bi-arrow-right"></i>
</a>
</div>
</section>
</main>







<div className="modal fade modal-li" id="coachModal" tabIndex="-1" aria-labelledby="coachModalLabel" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered modal-lg">
<div className="modal-content">
<div className="modal-header">
<h5 className="modal-title" id="coachModalLabel">{"Coach Profile"}</h5>
<button type="button" className="btn-close" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body" id="coachModalBody">

</div>
</div>
</div>
</div>

<div className="modal fade modal-li" id="nutriModal" tabIndex="-1" aria-labelledby="nutriModalLabel" aria-hidden="true">
<div className="modal-dialog modal-dialog-centered modal-lg">
<div className="modal-content">
<div className="modal-header">
<h5 className="modal-title" id="nutriModalLabel">{"Nutritionist Profile"}</h5>
<button type="button" className="btn-close" data-bs-dismiss="modal"></button>
</div>
<div className="modal-body" id="nutriModalBody">

</div>
</div>
</div>
</div>




    </div>;
}
