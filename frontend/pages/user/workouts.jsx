import { useEffect, useRef } from 'react';
import '../../css/pages/react-workouts.css';
import initializeController from '../../js/pages/workouts.js';
export default function Workouts() {
  const actions = useRef({});
  useEffect(() => {
    document.body.dataset.page = "workouts";
    initializeController();
  }, []);
  return <div className="page-workouts ">




<main className="page-wrapper wk-page">
<div className="container">

<header className="wk-head">
<div>
<h1 className="wk-title">{"Exercises"}</h1>
<p className="wk-lede">{"Pick a routine, log every set, beat last week."}</p>
</div>
<div className="wk-week" id="week-strip"></div>
</header>

<section className="wk-feature" id="feature" aria-label="Your next workout"></section>

<ul className="nav wk-tabs" role="tablist">
<li className="nav-item" role="presentation">
<button className="nav-link active" id="routines-tab" data-bs-toggle="tab" data-bs-target="#tab-routines" type="button" role="tab" aria-controls="tab-routines" aria-selected="true">{"\n            Routines "}<span className="wk-tab-count" id="count-routines"></span>
</button>
</li>
<li className="nav-item" role="presentation">
<button className="nav-link" id="exercises-tab" data-bs-toggle="tab" data-bs-target="#tab-exercises" type="button" role="tab" aria-controls="tab-exercises" aria-selected="false">{"\n            Exercises "}<span className="wk-tab-count" id="count-exercises"></span>
</button>
</li>
<li className="nav-item" role="presentation">
<button className="nav-link" id="history-tab" data-bs-toggle="tab" data-bs-target="#tab-history" type="button" role="tab" aria-controls="tab-history" aria-selected="false">{"\n            History "}<span className="wk-tab-count" id="count-history"></span>
</button>
</li>
<li className="nav-item" role="presentation">
<button className="nav-link" id="records-tab" data-bs-toggle="tab" data-bs-target="#tab-records" type="button" role="tab" aria-controls="tab-records" aria-selected="false">{"\n            Records "}<span className="wk-tab-count" id="count-records"></span>
</button>
</li>
</ul>
<div className="tab-content">

<section className="tab-pane fade show active" id="tab-routines" role="tabpanel" aria-labelledby="routines-tab">
<div className="wk-toolbar">
<label className="wk-search">
<i className="bi bi-search" aria-hidden="true"></i>
<input type="search" id="routine-search" placeholder="Search routines or exercises" aria-label="Search routines" />
</label>
<button type="button" className="wk-filter-toggle" data-bs-toggle="collapse" data-bs-target="#routine-filters" aria-expanded="false" aria-controls="routine-filters">
<i className="bi bi-sliders2" aria-hidden="true"></i>{"Filters"}<span className="wk-filter-count" id="routine-filter-count" hidden={true}></span>
</button>
</div>
<div className="collapse" id="routine-filters">
<div className="wk-filter-panel" id="routine-filter-groups"></div>
</div>
<div className="wk-results">
<span id="routine-results" aria-live="polite"></span>
<button type="button" className="wk-link-btn" id="routine-clear" hidden={true}>{"Clear filters"}</button>
<button type="button" className="wk-btn wk-btn-primary ms-auto" id="routine-create"><i className="bi bi-plus-lg" aria-hidden="true"></i>{"Create routine"}</button>
</div>
<div className="wk-tile-grid" id="routine-grid"></div>
</section>

<section className="tab-pane fade" id="tab-exercises" role="tabpanel" aria-labelledby="exercises-tab">
<h2 className="wk-h2">{"Pick a muscle"}</h2>
<div className="wk-muscle-grid" id="muscle-grid" role="group" aria-label="Filter exercises by muscle group"></div>
<div className="wk-toolbar">
<label className="wk-search">
<i className="bi bi-search" aria-hidden="true"></i>
<input type="search" id="exercise-search" placeholder="Search exercises" aria-label="Search exercises" />
</label>
<button type="button" className="wk-filter-toggle" data-bs-toggle="collapse" data-bs-target="#exercise-filters" aria-expanded="false" aria-controls="exercise-filters">
<i className="bi bi-sliders2" aria-hidden="true"></i>{"Filters"}<span className="wk-filter-count" id="exercise-filter-count" hidden={true}></span>
</button>
</div>
<div className="collapse" id="exercise-filters">
<div className="wk-filter-panel" id="exercise-filter-groups"></div>
</div>
<div className="wk-results">
<span id="exercise-results" aria-live="polite"></span>
<button type="button" className="wk-link-btn" id="exercise-clear" hidden={true}>{"Clear filters"}</button>
</div>
<div className="wk-ex-list" id="exercise-list"></div>
</section>

<section className="tab-pane fade" id="tab-history" role="tabpanel" aria-labelledby="history-tab">
<div className="wk-history-top">
<div>
<h2 className="wk-h2">{"Last 30 days"}</h2>
<div className="wk-numbers" id="history-numbers"></div>
</div>
<div>
<h2 className="wk-h2">{"Last 4 weeks"}</h2>
<div className="wk-calendar" id="history-calendar" aria-label="Training days in the last four weeks"></div>
</div>
</div>
<div id="history-list"></div>
<div className="text-center mt-4">
<button type="button" className="wk-link-btn" id="reset-demo"><i className="bi bi-arrow-counterclockwise" aria-hidden="true"></i>{"Reset demo data"}</button>
</div>
</section>

<section className="tab-pane fade" id="tab-records" role="tabpanel" aria-labelledby="records-tab">
<h2 className="wk-h2">{"Recent PRs"}</h2>
<div className="wk-pr-rail" id="pr-recent"></div>
<h2 className="wk-h2">{"All-time bests"}</h2>
<div className="wk-best-grid" id="pr-grid"></div>
</section>
</div>
</div>
</main>







    </div>;
}
