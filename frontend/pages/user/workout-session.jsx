import { useEffect, useRef } from 'react';
import '../../css/pages/react-workoutsession.css';
import initializeController from '../../js/pages/workouts.js';
export default function WorkoutSession() {
  const actions = useRef({});
  useEffect(() => {
    document.body.dataset.page = "workout-session";
    initializeController();
  }, []);
  return <div className="page-workout-session wk-session-body">



<header className="wk-session-bar">
<div className="container wk-session-bar-inner">
<button type="button" className="wk-icon-btn" id="session-leave" aria-label="Leave workout (progress is saved)" title="Leave, your progress is saved">
<i className="bi bi-chevron-left" aria-hidden="true"></i>
</button>
<div className="wk-session-title">
<div className="wk-session-name" id="session-name">{"Workout"}</div>
<div className="wk-session-clock" id="session-clock" aria-label="Workout time">{"0:00"}</div>
</div>
<button type="button" className="wk-btn wk-btn-primary" id="session-finish">{"Finish"}</button>
</div>
<div className="wk-session-progress" role="progressbar" aria-label="Sets completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
<span id="session-progress"></span>
</div>
</header>

<main className="container wk-session-container">

<div className="wk-session-stats" id="session-summary" aria-live="polite">
<div className="wk-number"><strong id="sum-sets">{"0/0"}</strong><span>{"Sets"}</span></div>
<div className="wk-number"><strong id="sum-reps">{"0"}</strong><span>{"Reps"}</span></div>
<div className="wk-number"><strong id="sum-volume">{"0"}</strong><span>{"kg lifted"}</span></div>
<div className="wk-number" id="sum-prs-tile"><strong id="sum-prs">{"0"}</strong><span>{"PRs"}</span></div>
</div>

<div id="session-exercises"></div>
<div className="text-center mt-4" id="session-discard-wrap">
<button type="button" className="wk-link-btn" id="session-discard"><i className="bi bi-trash3" aria-hidden="true"></i>{"Discard workout"}</button>
</div>
</main>

<div className="wk-rest-bar" id="rest-bar" role="timer" aria-live="off" hidden={true}>
<div className="wk-rest-track"><span id="rest-progress"></span></div>
<div className="container wk-rest-inner">
<div className="wk-rest-info">
<div className="wk-rest-label">{"Rest"}</div>
<div className="wk-rest-time" id="rest-time">{"0:00"}</div>
<div className="wk-rest-next" id="rest-next"></div>
</div>
<div className="wk-rest-controls">
<button type="button" className="wk-rest-btn" data-rest-adjust="-15" aria-label="Remove 15 seconds">{"-15"}</button>
<button type="button" className="wk-rest-btn" data-rest-adjust="15" aria-label="Add 15 seconds">{"+15"}</button>
<button type="button" className="wk-rest-btn" id="rest-pause" aria-label="Pause rest timer"><i className="bi bi-pause-fill" aria-hidden="true"></i></button>
<button type="button" className="wk-rest-btn wk-rest-skip" id="rest-skip">{"Skip"}</button>
</div>
</div>
</div>

<div className="modal fade modal-li" id="finishModal" tabIndex="-1" aria-labelledby="finishModalTitle" aria-hidden="true" data-bs-backdrop="static" data-bs-keyboard="false">
<div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down">
<div className="modal-content">
<div className="modal-header">
<h5 className="modal-title" id="finishModalTitle">{"Workout summary"}</h5>
</div>
<div className="modal-body" id="finish-body"></div>
<div className="modal-footer wk-modal-footer" id="finish-actions">
<button type="button" className="wk-btn wk-btn-ghost" data-bs-dismiss="modal">{"Keep training"}</button>
<button type="button" className="wk-btn wk-btn-primary" id="finish-save"><i className="bi bi-check2" aria-hidden="true"></i>{"Save workout"}</button>
</div>
<div className="modal-footer wk-modal-footer" id="finish-done-actions" hidden={true}>
<a href="/exercises" className="wk-btn wk-btn-ghost">{"Done"}</a>
<a href="/exercises#history" className="wk-btn wk-btn-primary">{"View history"}</a>
</div>
</div>
</div>
</div>





    </div>;
}
