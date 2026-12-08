import { useEffect, useRef } from 'react';
import '../../css/pages/react-communityposts.css';
import initializeController from '../../js/pages/community-posts.js';
export default function CommunityPosts() {
  const actions = useRef({});
  useEffect(() => {
    initializeController();
  }, []);
  return <div className="page-community-posts ">




<main className="page-wrapper">
<div className="container">

<div className="posts-page-header fade-in-up">
<div className="posts-header-left">
<a href="/community" className="posts-back-link">
<i className="bi bi-arrow-left" aria-hidden="true"></i>{" Back to community\n          "}</a>
<h1 className="posts-page-title">
{"Community posts\n          "}</h1>
<p className="posts-header-sub">{"Real stories, real results. Browse the latest from our fitness family."}</p>
</div>
<a href="/community#compose" className="btn-li-primary">
<i className="bi bi-plus-lg" aria-hidden="true"></i>{" Create post\n        "}</a>
</div>

<div className="posts-filters-bar fade-in-up fade-in-up-delay-1" id="posts-filters-bar">
<div className="posts-filters-inner">
<div className="feed-filters" id="filter-chips">
<button className="filter-chip active" data-filter="all"><i className="bi bi-grid" aria-hidden="true"></i>{"All"}</button>
<button className="filter-chip" data-filter="tips"><i className="bi bi-lightbulb" aria-hidden="true"></i>{"Tips"}</button>
<button className="filter-chip" data-filter="workout"><i className="bi bi-stopwatch" aria-hidden="true"></i>{"Workouts"}</button>
<button className="filter-chip" data-filter="nutrition"><i className="bi bi-egg-fried" aria-hidden="true"></i>{"Nutrition"}</button>
<button className="filter-chip" data-filter="progress"><i className="bi bi-graph-up" aria-hidden="true"></i>{"Progress"}</button>
<button className="filter-chip" data-filter="question"><i className="bi bi-question-circle" aria-hidden="true"></i>{"Questions"}</button>
<button className="filter-chip" data-filter="motivation"><i className="bi bi-fire" aria-hidden="true"></i>{"Motivation"}</button>
</div>
<div className="posts-filter-right">
<span className="feed-count" id="feed-count"></span>
<select className="feed-sort-select" id="feed-sort" aria-label="Sort posts">
<option value="newest">{"Newest"}</option>
<option value="popular">{"Most liked"}</option>
<option value="comments">{"Most comments"}</option>
</select>
</div>
</div>
</div>

<div className="row g-4">

<div className="col-lg-8">
<div id="posts-feed"></div>
<div className="load-more-wrap" id="load-more-wrap" style={{
              "display": "none"
            }}>
<button className="btn-li-outline" id="load-more-btn">
<i className="bi bi-arrow-down-circle me-1" aria-hidden="true"></i>{" Load more posts\n            "}</button>
</div>
</div>

<div className="col-lg-4 community-sidebar">

<div className="widget fade-in-up fade-in-up-delay-2">
<div className="widget-title">
<i className="bi bi-trophy-fill text-warning" aria-hidden="true"></i>{" Top contributors\n            "}</div>
<div className="contributor-list" id="contributor-list"></div>
</div>

<div className="widget fade-in-up fade-in-up-delay-3">
<div className="widget-title">
<i className="bi bi-bar-chart-fill text-primary" aria-hidden="true"></i>{" Activity this week\n            "}</div>
<div className="activity-stats" id="activity-stats"></div>
</div>

<div className="widget fade-in-up fade-in-up-delay-3">
<div className="widget-title">
<i className="bi bi-hash text-accent" aria-hidden="true"></i>{" Trending tags\n            "}</div>
<div className="tags-cloud" id="tags-cloud"></div>
</div>

<div className="widget fade-in-up" style={{
              "animationDelay": "0.5s"
            }}>
<div className="widget-title">
<i className="bi bi-shield-check text-success" aria-hidden="true"></i>{" Community guidelines\n            "}</div>
<ul className="guidelines-list">
<li><i className="bi bi-check2-circle text-success" aria-hidden="true"></i>{"Be supportive & encouraging"}</li>
<li><i className="bi bi-check2-circle text-success" aria-hidden="true"></i>{"Share evidence-based advice"}</li>
<li><i className="bi bi-check2-circle text-success" aria-hidden="true"></i>{"Respect everyone's journey"}</li>
<li><i className="bi bi-check2-circle text-success" aria-hidden="true"></i>{"No spam or self-promotion"}</li>
<li><i className="bi bi-check2-circle text-success" aria-hidden="true"></i>{"Report harmful content"}</li>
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
<ul className="report-reason-list" id="report-reason-list">
<li><i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>{"Spam or misleading content"}</li>
<li><i className="bi bi-person-x me-2" aria-hidden="true"></i>{"Harassment or bullying"}</li>
<li><i className="bi bi-heart-pulse me-2" aria-hidden="true"></i>{"Dangerous health advice"}</li>
<li><i className="bi bi-shield-x me-2" aria-hidden="true"></i>{"Intellectual property violation"}</li>
<li><i className="bi bi-three-dots me-2" aria-hidden="true"></i>{"Other reason"}</li>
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
