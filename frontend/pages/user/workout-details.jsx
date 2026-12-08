import { useEffect, useRef } from 'react';
import '../../css/pages/react-workoutdetails.css';
import initializeController from '../../js/pages/workouts.js';
export default function WorkoutDetails() {
  const actions = useRef({});
  useEffect(() => {
    document.body.dataset.page = "workout-details";
    initializeController();
  }, []);
  return <div className="page-workout-details ">




<main className="page-wrapper wk-page">
<div className="container">
<a href="/exercises" className="wk-back-link"><i className="bi bi-arrow-left" aria-hidden="true"></i>{"All routines"}</a>

<div id="detail-root"></div>
</div>
</main>

<div className="wk-mobile-cta d-lg-none" id="detail-cta" hidden={true}></div>







    </div>;
}
