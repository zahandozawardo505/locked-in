import { useEffect, useRef } from 'react';
import '../../css/pages/react-community.css';
import initializeController from '../../js/pages/community.js';
export default function Community() {
  const actions = useRef({});
  useEffect(() => {
    initializeController();
  }, []);
  return <div className="page-community ">




<main className="page-wrapper">
<div className="container">
<div className="row">

<div className="col-lg-8">

<div className="page-header fade-in-up d-flex align-items-center justify-content-between flex-wrap gap-3">
<div>
<h1>{"Community"}</h1>
<p className="page-subtitle">{"Connect, share, and grow with fellow fitness enthusiasts"}</p>
</div>
<a href="/community/posts" className="btn-li-outline">
<i className="bi bi-collection-play me-2" aria-hidden="true"></i>{"Browse demo posts\n            "}</a>
</div>

<div className="create-post-card fade-in-up fade-in-up-delay-1">
<div className="d-flex gap-3">
<div className="avatar-placeholder" style={{
                  "background": "rgba(255,145,0,0.15)",
                  "color": "#ff9100"
                }}>{"JL"}</div>
<div className="flex-grow-1">
<textarea className="post-input" id="post-input" placeholder="What's on your mind, Jordan? Share a workout, tip, or progress update… (Ctrl+Enter to post)"></textarea>
<div className="post-category-row">
<label htmlFor="post-category-select"><i className="bi bi-tag me-1" aria-hidden="true"></i>{"Category:"}</label>
<select className="post-category-select" id="post-category-select">
<option value="all">{"General"}</option>
<option value="tips">{"Tip"}</option>
<option value="workout">{"Workout"}</option>
<option value="nutrition">{"Nutrition"}</option>
<option value="progress">{"Progress"}</option>
<option value="question">{"Question"}</option>
</select>
</div>
<div className="create-post-toolbar">
<div className="toolbar-actions">
<button className="toolbar-btn" title="Add photo"><i className="bi bi-image" aria-hidden="true"></i><span className="btn-label">{"Photo"}</span></button>
<button className="toolbar-btn" title="Add workout"><i className="bi bi-stopwatch" aria-hidden="true"></i><span className="btn-label">{"Workout"}</span></button>
<button className="toolbar-btn" title="Tag someone"><i className="bi bi-at" aria-hidden="true"></i><span className="btn-label">{"Tag"}</span></button>
</div>
<button className="btn-li-primary" id="create-post-btn">
<i className="bi bi-send-fill" aria-hidden="true"></i>{" Post\n                  "}</button>
</div>
</div>
</div>
</div>

<div className="feed-filters fade-in-up fade-in-up-delay-2">
<button className="filter-chip active" data-filter="all"><i className="bi bi-grid" aria-hidden="true"></i>{"All posts"}</button>
<button className="filter-chip" data-filter="tips"><i className="bi bi-lightbulb" aria-hidden="true"></i>{"Tips"}</button>
<button className="filter-chip" data-filter="workout"><i className="bi bi-stopwatch" aria-hidden="true"></i>{"Workouts"}</button>
<button className="filter-chip" data-filter="nutrition"><i className="bi bi-egg-fried" aria-hidden="true"></i>{"Nutrition"}</button>
<button className="filter-chip" data-filter="progress"><i className="bi bi-graph-up" aria-hidden="true"></i>{"Progress"}</button>
<button className="filter-chip" data-filter="question"><i className="bi bi-question-circle" aria-hidden="true"></i>{"Questions"}</button>
</div>

<div className="feed-meta-row fade-in-up fade-in-up-delay-2">
<span className="feed-count" id="feed-count">{"5 posts"}</span>
<select className="feed-sort-select" id="feed-sort" aria-label="Sort posts">
<option value="newest">{"Newest first"}</option>
<option value="popular">{"Most liked"}</option>
<option value="comments">{"Most discussed"}</option>
</select>
</div>

<div id="community-feed"></div>
</div>

<div className="col-lg-4 community-sidebar">

<div className="widget fade-in-up fade-in-up-delay-1" style={{
              "border": "1px solid rgba(255,145,0,0.3)",
              "background": "linear-gradient(135deg, rgba(255,145,0,0.08), rgba(0,230,118,0.05))"
            }}>
<div className="widget-title" style={{
                "color": "var(--color-heading)"
              }}><i className="bi bi-collection" aria-hidden="true"></i>{" Demo posts page"}</div>
<p style={{
                "fontSize": "var(--fs-sm)",
                "color": "var(--color-text-secondary)",
                "marginBottom": "var(--space-md)",
                "lineHeight": "var(--lh-base)"
              }}>{"\n              Explore the dedicated demo feed with 12 curated fitness stories, workouts, polls, macros, and comments.\n            "}</p>
<a href="/community/posts" className="btn-li-primary btn-sm w-100 text-center d-inline-block">
<i className="bi bi-arrow-right-circle me-1" aria-hidden="true"></i>{" Open demo posts page\n            "}</a>
</div>

<div className="widget fade-in-up fade-in-up-delay-2">
<div className="widget-title"><i className="bi bi-people-fill text-primary" aria-hidden="true"></i>{" Community"}</div>
<div className="community-stats-grid">
<div className="community-stat-item">
<span className="community-stat-value">{"12.4K"}</span>
<span className="community-stat-label">{"Members"}</span>
</div>
<div className="community-stat-item">
<span className="community-stat-value">{"173"}</span>
<span className="community-stat-label">{"Posts today"}</span>
</div>
<div className="community-stat-item">
<span className="community-stat-value">{"98%"}</span>
<span className="community-stat-label">{"Positive"}</span>
</div>
<div className="community-stat-item">
<span className="community-stat-value">{"247"}</span>
<span className="community-stat-label">{"Online now"}</span>
</div>
</div>
</div>

<div className="widget fade-in-up fade-in-up-delay-3">
<div className="widget-title"><i className="bi bi-fire text-accent" aria-hidden="true"></i>{" Trending topics"}</div>
<div className="trending-item">
<span className="trending-rank">{"1"}</span>
<div>
<div className="trending-topic">{"#LegDay"}</div>
<div className="trending-posts">{"342 posts this week"}</div>
</div>
</div>
<div className="trending-item">
<span className="trending-rank">{"2"}</span>
<div>
<div className="trending-topic">{"#MealPrep"}</div>
<div className="trending-posts">{"278 posts this week"}</div>
</div>
</div>
<div className="trending-item">
<span className="trending-rank">{"3"}</span>
<div>
<div className="trending-topic">{"#TransformationTuesday"}</div>
<div className="trending-posts">{"195 posts this week"}</div>
</div>
</div>
<div className="trending-item">
<span className="trending-rank">{"4"}</span>
<div>
<div className="trending-topic">{"#IntermittentFasting"}</div>
<div className="trending-posts">{"156 posts this week"}</div>
</div>
</div>
<div className="trending-item">
<span className="trending-rank">{"5"}</span>
<div>
<div className="trending-topic">{"#MindsetMatters"}</div>
<div className="trending-posts">{"128 posts this week"}</div>
</div>
</div>
</div>

<div className="widget fade-in-up fade-in-up-delay-4">
<div className="widget-title"><i className="bi bi-person-plus text-primary" aria-hidden="true"></i>{" Suggested people"}</div>
<div className="suggested-user">
<div className="avatar-placeholder sm" style={{
                  "background": "rgba(255,82,82,0.15)",
                  "color": "#ff5252"
                }}>{"MC"}</div>
<div className="suggested-user-info">
<div className="suggested-user-name">{"Marcus Chen "}<i className="bi bi-patch-check-fill text-primary" style={{
                      "fontSize": "0.7rem"
                    }} aria-hidden="true"></i></div>
<div className="suggested-user-role">{"Personal trainer"}</div>
</div>
<button className="btn-li-outline btn-sm follow-btn" id="follow-mc">{"Follow"}</button>
</div>
<div className="suggested-user">
<div className="avatar-placeholder sm" style={{
                  "background": "rgba(64,196,255,0.15)",
                  "color": "#40c4ff"
                }}>{"SP"}</div>
<div className="suggested-user-info">
<div className="suggested-user-name">{"Samira Patel "}<i className="bi bi-patch-check-fill text-primary" style={{
                      "fontSize": "0.7rem"
                    }} aria-hidden="true"></i></div>
<div className="suggested-user-role">{"Nutritionist"}</div>
</div>
<button className="btn-li-outline btn-sm follow-btn" id="follow-sp">{"Follow"}</button>
</div>
<div className="suggested-user">
<div className="avatar-placeholder sm" style={{
                  "background": "rgba(105,240,174,0.15)",
                  "color": "#69f0ae"
                }}>{"OB"}</div>
<div className="suggested-user-info">
<div className="suggested-user-name">{"Olivia Brooks"}</div>
<div className="suggested-user-role">{"Member"}</div>
</div>
<button className="btn-li-outline btn-sm follow-btn" id="follow-ob">{"Follow"}</button>
</div>
</div>

<div className="widget fade-in-up fade-in-up-delay-4" style={{
              "animationDelay": "0.5s"
            }}>
<div className="widget-title"><i className="bi bi-shield-check text-success" aria-hidden="true"></i>{" Community guidelines"}</div>
<ul style={{
                "listStyle": "none",
                "padding": "0",
                "margin": "0",
                "fontSize": "var(--fs-sm)",
                "color": "var(--color-text-secondary)"
              }}>
<li style={{
                  "padding": "4px 0"
                }}><i className="bi bi-check2 text-success me-2" aria-hidden="true"></i>{"Be supportive and encouraging"}</li>
<li style={{
                  "padding": "4px 0"
                }}><i className="bi bi-check2 text-success me-2" aria-hidden="true"></i>{"Share evidence-based advice"}</li>
<li style={{
                  "padding": "4px 0"
                }}><i className="bi bi-check2 text-success me-2" aria-hidden="true"></i>{"Respect everyone's fitness journey"}</li>
<li style={{
                  "padding": "4px 0"
                }}><i className="bi bi-check2 text-success me-2" aria-hidden="true"></i>{"No spam or self-promotion"}</li>
<li style={{
                  "padding": "4px 0"
                }}><i className="bi bi-check2 text-success me-2" aria-hidden="true"></i>{"Report harmful content"}</li>
</ul>
</div>
</div>
</div>
</div>
</main>

<div className="modal fade modal-li" id="reportModal" tabIndex="-1">
<div className="modal-dialog modal-dialog-centered">
<div className="modal-content">
<div className="modal-header">
<h5 className="modal-title"><i className="bi bi-flag text-danger me-2" aria-hidden="true"></i>{"Report post"}</h5>
<button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
</div>
<div className="modal-body">
<p style={{
              "color": "var(--color-text-secondary)",
              "fontSize": "var(--fs-sm)",
              "marginBottom": "var(--space-md)"
            }}>{"\n            Why are you reporting this post? Select the most appropriate reason.\n          "}</p>
<ul className="report-reason-list">
<li><i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>{"Spam or misleading content"}</li>
<li><i className="bi bi-person-x me-2" aria-hidden="true"></i>{"Harassment or bullying"}</li>
<li><i className="bi bi-heart-pulse me-2" aria-hidden="true"></i>{"Dangerous health advice"}</li>
<li><i className="bi bi-shield-x me-2" aria-hidden="true"></i>{"Intellectual property violation"}</li>
<li><i className="bi bi-three-dots me-2" aria-hidden="true"></i>{"Other"}</li>
</ul>
</div>
<div className="modal-footer">
<button type="button" className="btn-li-outline" data-bs-dismiss="modal">{"Cancel"}</button>
<button type="button" className="btn-li-danger" id="submit-report-btn">
<i className="bi bi-flag-fill" aria-hidden="true"></i>{" Submit report\n          "}</button>
</div>
</div>
</div>
</div>







    </div>;
}
