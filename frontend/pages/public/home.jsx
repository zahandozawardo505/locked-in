import { useEffect, useRef } from 'react';
import '../../css/pages/react-home.css';
import '../../css/pages/home-brand.css';
import initializeInline from '../../js/pages/home-page.js';
export default function Home() {
  const actions = useRef({});
  useEffect(() => {
    actions.current = initializeInline();
  }, []);
  return <div className="page-home home-page">





<header className="lh-hero" aria-labelledby="lh-hero-title">
<div className="lh-hero-media" aria-hidden="true">
<img src="/assets/workouts/1517963879433-6ad2b056d712.jpg" alt="" />
</div>
<div className="lh-hero-streaks" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
<div className="container lh-hero-grid">
<div className="lh-hero-top">
<span>Your training, organised</span>
<span className="d-none d-md-inline">Progress that lasts</span>
<nav className="lh-hero-links d-none d-lg-flex" aria-label="Explore">
<a href="/exercises">Exercises</a>
<a href="/coaches">Coaches</a>
<a href="/nutritionists">Nutrition</a>
<a href="/community/posts">Community</a>
</nav>
</div>
<div className="lh-hero-main">
<div className="lh-hero-panel">
<span className="eyebrow">Workouts · Nutrition · Coaching</span>
<h1 className="hero-title" id="lh-hero-title">Every set logged.<br /><span className="lh-hero-accent">Every meal tracked.</span><br />Train Locked In.</h1>
<p className="hero-subtitle">Workout plans, nutrition tracking and real coaches in one app. Log every set and watch your records climb.</p>
</div>
<a className="lh-hero-session" href="/exercises/details?id=push-day" aria-label="Preview today's session: Push Day">
<img src="/assets/workouts/1598971639058-fab3c3109a00.jpg" alt="" />
<span className="lh-hero-play" aria-hidden="true"><i className="bi bi-play-fill"></i></span>
<span className="lh-hero-session-text"><small>Today&apos;s session</small><strong>Push Day · 45 min</strong></span>
</a>
</div>
<div className="lh-hero-bottom">
<div className="hero-stats lh-hero-stats">
<div className="hero-stat-item"><div className="hero-stat-value">2.4K+</div><div className="hero-stat-label">Active members</div></div>
<div className="hero-stat-item"><div className="hero-stat-value">180+</div><div className="hero-stat-label">Verified coaches</div></div>
<div className="hero-stat-item"><div className="hero-stat-value">95+</div><div className="hero-stat-label">Nutritionists</div></div>
<div className="hero-stat-item"><div className="hero-stat-value">50K+</div><div className="hero-stat-label">Workouts logged</div></div>
</div>
<div className="lh-hero-actions">
<a href="/register" className="btn-pink" id="hero-start-btn"><i className="bi bi-lightning-charge-fill" aria-hidden="true"></i> Start Training</a>
<a href="/coaches" className="btn-ghost" id="hero-coach-btn">Find a Coach <i className="bi bi-arrow-right" aria-hidden="true"></i></a>
</div>
</div>
</div>
</header>
<div className="lh-pro-strip">
<div className="container">
<a href="/professionals/apply" className="lh-pro-link" id="btn-pro-signup">
<span className="lh-pro-badge"><i className="bi bi-briefcase-fill" aria-hidden="true"></i> For Pros</span>
<span>Coach or nutritionist? Build your client list on Locked-In.</span>
<span className="lh-pro-cta">Sign Up as a Coach / Nutritionist <i className="bi bi-arrow-right" aria-hidden="true"></i></span>
</a>
</div>
</div>
<main className="container lh-home-main">

<section className="mb-5" id="coaches">
<div className="section-heading">
<div><span className="eyebrow">Coaching</span><h2><span>{"Top"}</span>{" Coaches This Month"}</h2></div>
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
<span className="pro-card-specialty">{"Conditioning"}</span>
<span className="pro-card-rating"><i className="bi bi-star-fill"></i>{" 4.8"}</span>
</div>
<div className="pro-card-body">
<div className="pro-card-name">{"Sarah Lin"}</div>
<div className="pro-card-title">{"ACE-CPT · 6 yrs exp."}</div>
<div className="pro-card-tags">
<span className="pro-tag">{"Conditioning"}</span>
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
<div><span className="eyebrow">Nutrition</span><h2><span>{"Top"}</span>{" Nutritionists This Month"}</h2></div>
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
                "background": "linear-gradient(135deg, #0b2a5e, #123a7a)",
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
                "background": "linear-gradient(135deg, #0b2a5e, #123a7a)",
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
                    "background": "var(--color-pink-soft)",
                    "border": "3px solid var(--color-pink)",
                    "display": "flex",
                    "alignItems": "center",
                    "justifyContent": "center",
                    "margin": "0 auto",
                    "fontSize": "2rem",
                    "color": "var(--color-pink)"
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
<div className="lh-community">
<div className="lh-community-copy">
<span className="eyebrow">Live fitness community</span>
<h2 className="lh-community-title">Connect, share &amp; stay accountable</h2>
<p>Join dedicated athletes and everyday lifters. Browse real workouts, high-protein recipes, PR celebrations, polls and coaching tips in the community feed.</p>
<div className="d-flex flex-wrap gap-3">
<a href="/community/posts" className="btn-pink"><i className="bi bi-chat-square-dots-fill" aria-hidden="true"></i> Open Community Posts</a>
<a href="/community" className="btn-ghost"><i className="bi bi-pencil-square" aria-hidden="true"></i> Create a Post</a>
</div>
</div>
<div className="lh-community-stats">
<div><strong>12.4K+</strong><span>Active members</span></div>
<div><strong>12+</strong><span>Featured stories</span></div>
<div><strong>6</strong><span>Post categories</span></div>
<div><strong>100%</strong><span>Supportive vibes</span></div>
</div>
</div>
</section>

<section className="mb-5" id="cta-section">
<div className="lh-cta">
<div className="lh-cta-media" aria-hidden="true"><img src="/assets/workouts/1605296867304-46d5465a13f1.jpg" alt="" /></div>
<div className="lh-cta-copy">
<span className="eyebrow">Start today</span>
<h2>Ready to lock in?</h2>
<p>Join thousands training smarter every day.</p>
</div>
<a href="/register" className="btn-pink" id="cta-start-btn">Start Training <i className="bi bi-arrow-right" aria-hidden="true"></i></a>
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
