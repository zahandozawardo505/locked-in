import { useEffect, useRef } from 'react';
import '../../css/pages/react-nutrition.css';
import initializeController from '../../js/pages/nutrition.js';
export default function Nutrition() {
  const actions = useRef({});
  useEffect(() => {
    document.body.dataset.page = "nutrition";
    initializeController();
  }, []);
  return <div className="page-nutrition ">


<main className="page-wrapper nutrition-page">
<div className="container">
<header className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
<div>
<p className="text-primary fw-semibold small mb-2">{"Fuel your progress"}</p>
<h1 className="mb-2">{"Nutrition tracker"}</h1>
<p className="text-secondary mb-0">{"Set a daily target, log what you eat, and keep your plan in view."}</p>
</div>
<span id="targetsBadge" className="badge-li badge-muted">{"Targets not set"}</span>
</header>
<section className="row g-4 mb-4" aria-label="Today's nutrition overview">
<div className="col-lg-4">
<article className="card-li-flat h-100 text-center">
<h2 className="h5 text-start mb-3">{"Calories"}</h2>
<div className="ring-wrap">
<svg className="ring" viewBox="0 0 120 120" role="img" aria-label="Calories consumed compared with daily target">
<circle className="ring-track" cx="60" cy="60" r="52"></circle>
<circle className="ring-fill" id="calRing" cx="60" cy="60" r="52"></circle>
</svg>
<div className="ring-center">
<span className="ring-big" id="calConsumed">{"0"}</span>
<span className="ring-small">{"of "}<span id="calTarget">{"--"}</span>{" kcal"}</span>
</div>
</div>
<p className="remaining-text mt-3 mb-0" id="calRemaining">{"Set your targets to see what's left"}</p>
</article>
</div>
<div className="col-lg-8">
<article className="card-li-flat h-100">
<div className="d-flex justify-content-between align-items-center mb-4">
<h2 className="h5 mb-0">{"Daily macros"}</h2>
<span className="text-secondary small">{"Consumed / target"}</span>
</div>
<div className="macro-row">
<span className="macro-label"><span className="dot dot-protein"></span>{"Protein"}</span>
<span className="macro-nums"><span id="proteinConsumed">{"0"}</span>{" / "}<span id="proteinTarget">{"--"}</span>{" g"}</span>
<div className="macro-bar"><div className="progress-bar bar-protein" id="proteinBar" style={{
                    "width": "0%"
                  }}></div></div>
</div>
<div className="macro-row">
<span className="macro-label"><span className="dot dot-carbs"></span>{"Carbs"}</span>
<span className="macro-nums"><span id="carbsConsumed">{"0"}</span>{" / "}<span id="carbsTarget">{"--"}</span>{" g"}</span>
<div className="macro-bar"><div className="progress-bar bar-carbs" id="carbsBar" style={{
                    "width": "0%"
                  }}></div></div>
</div>
<div className="macro-row">
<span className="macro-label"><span className="dot dot-fat"></span>{"Fat"}</span>
<span className="macro-nums"><span id="fatConsumed">{"0"}</span>{" / "}<span id="fatTarget">{"--"}</span>{" g"}</span>
<div className="macro-bar"><div className="progress-bar bar-fat" id="fatBar" style={{
                    "width": "0%"
                  }}></div></div>
</div>
</article>
</div>
</section>
<div className="row g-4">
<div className="col-lg-5">
<section className="card-li-flat mb-4" aria-labelledby="calculator-title">
<div className="card-li-header">
<h2 className="h5" id="calculator-title">{"Calorie & macro calculator"}</h2>
<i className="bi bi-calculator text-primary" aria-hidden="true"></i>
</div>
<p className="text-secondary small mb-4">{"Enter your details to estimate a daily calorie and macro target."}</p>
<form id="calcForm" noValidate={true}>
<fieldset className="mb-3">
<legend className="form-label">{"Sex used for this estimate"}</legend>
<div className="seg">
<input className="btn-check" type="radio" name="sex" id="sexMale" defaultValue="male" defaultChecked={true} />
<label className="seg-btn" htmlFor="sexMale">{"Male"}</label>
<input className="btn-check" type="radio" name="sex" id="sexFemale" defaultValue="female" />
<label className="seg-btn" htmlFor="sexFemale">{"Female"}</label>
</div>
<div className="form-text">{"This calculator uses a sex-specific equation and is an estimate."}</div>
</fieldset>
<div className="row g-3">
<div className="col-4">
<label className="form-label" htmlFor="age">{"Age"}</label>
<input className="form-control-li" type="number" id="age" min="15" max="100" inputMode="numeric" placeholder="Years" aria-describedby="ageError" />
<div className="invalid-feedback" id="ageError"></div>
</div>
<div className="col-4">
<label className="form-label" htmlFor="height">{"Height"}</label>
<input className="form-control-li" type="number" id="height" min="100" max="250" inputMode="decimal" placeholder="cm" aria-describedby="heightError" />
<div className="invalid-feedback" id="heightError"></div>
</div>
<div className="col-4">
<label className="form-label" htmlFor="weight">{"Weight"}</label>
<input className="form-control-li" type="number" id="weight" min="30" max="300" inputMode="decimal" placeholder="kg" aria-describedby="weightError" />
<div className="invalid-feedback" id="weightError"></div>
</div>
</div>
<div className="mt-3">
<label className="form-label" htmlFor="activity">{"Activity level"}</label>
<select className="form-select-li" id="activity" defaultValue="1.55">
<option value="1.2">{"Mostly sedentary"}</option>
<option value="1.375">{"Light activity (1–3 days/week)"}</option>
<option value="1.55">{"Moderate activity (3–5 days/week)"}</option>
<option value="1.725">{"Very active (6–7 days/week)"}</option>
<option value="1.9">{"Highly active (physical job or intense training)"}</option>
</select>
</div>
<fieldset className="mt-3">
<legend className="form-label">{"Your goal"}</legend>
<div className="goal-grid">
<input className="btn-check" type="radio" name="goal" id="goalLose" defaultValue="lose" />
<label className="goal-btn" htmlFor="goalLose"><i className="bi bi-arrow-down-circle" aria-hidden="true"></i>{"Lose weight"}</label>
<input className="btn-check" type="radio" name="goal" id="goalMaintain" defaultValue="maintain" defaultChecked={true} />
<label className="goal-btn" htmlFor="goalMaintain"><i className="bi bi-dash-circle" aria-hidden="true"></i>{"Maintain"}</label>
<input className="btn-check" type="radio" name="goal" id="goalGain" defaultValue="gain" />
<label className="goal-btn" htmlFor="goalGain"><i className="bi bi-arrow-up-circle" aria-hidden="true"></i>{"Gain weight"}</label>
</div>
</fieldset>
<div className="row g-3 mt-1">
<div className="col-sm-6">
<label className="form-label" htmlFor="proteinSetting">{"Protein target"}</label>
<select className="form-select-li" id="proteinSetting" defaultValue="auto">
<option value="auto">{"Recommended for my goal"}</option>
<option value="1.6">{"1.6 g per kg"}</option>
<option value="2">{"2.0 g per kg"}</option>
<option value="2.2">{"2.2 g per kg"}</option>
</select>
</div>
<div className="col-sm-6">
<label className="form-label" htmlFor="fatSetting">{"Calories from fat"}</label>
<select className="form-select-li" id="fatSetting" defaultValue="0.30">
<option value="0.20">{"20%"}</option>
<option value="0.25">{"25%"}</option>
<option value="0.30">{"30%"}</option>
<option value="0.35">{"35%"}</option>
</select>
</div>
</div>
<button className="btn-li-primary w-100 justify-content-center mt-4" type="submit">
<i className="bi bi-clipboard2-pulse" aria-hidden="true"></i>{"Calculate my targets\n              "}</button>
</form>
</section>
<section className="card-li-flat" aria-labelledby="results-title">
<div className="card-li-header">
<h2 className="h5" id="results-title">{"Your estimates"}</h2>
<i className="bi bi-activity text-primary" aria-hidden="true"></i>
</div>
<p className="text-secondary small" id="resultsEmpty">{"Complete the calculator to see your estimated targets."}</p>
<div id="resultsBody" className="d-none">
<div className="result-block">
<div className="result-label">{"Daily calorie target"}</div>
<div className="result-big"><span id="targetValue">{"0"}</span>
<small className="fs-6">{"kcal"}</small></div>
<p className="result-note mb-0" id="goalNote"></p>
</div>
<div className="row g-3 mb-3">
<div className="col-6"><div className="stat-card"><div><div className="stat-value" id="bmrValue">{"0"}</div><div className="stat-label">{"BMR kcal"}</div></div></div></div>
<div className="col-6"><div className="stat-card"><div><div className="stat-value" id="tdeeValue">{"0"}</div><div className="stat-label">{"Maintenance kcal"}</div></div></div></div>
</div>
<div className="result-block">
<div className="result-label mb-3">{"Suggested macro split"}</div>
<div className="macro-split mb-3" role="img" aria-label="Suggested macro calorie split">
<div className="split-seg bar-protein" id="splitProtein"></div>
<div className="split-seg bar-carbs" id="splitCarbs"></div>
<div className="split-seg bar-fat" id="splitFat"></div>
</div>
<div className="d-flex justify-content-between gap-2 text-center">
<div className="macro-tile flex-fill"><div className="macro-grams"><span id="resProtein">{"0"}</span>{"g"}</div><div>{"Protein"}</div><div className="macro-pct" id="resProteinPct">{"0%"}</div></div>
<div className="macro-tile flex-fill"><div className="macro-grams"><span id="resCarbs">{"0"}</span>{"g"}</div><div>{"Carbs"}</div><div className="macro-pct" id="resCarbsPct">{"0%"}</div></div>
<div className="macro-tile flex-fill"><div className="macro-grams"><span id="resFat">{"0"}</span>{"g"}</div><div>{"Fat"}</div><div className="macro-pct" id="resFatPct">{"0%"}</div></div>
</div>
</div>
<div className="alert alert-warning d-none mb-0" id="calcWarning" role="status"></div>
<div className="mt-3">
<h3 className="h6">{"BMI estimate: "}<span id="bmiValue">{"--"}</span>{" · "}<span id="bmiCategory"></span></h3>
<p className="text-secondary small mb-2" id="bmiNote"></p>
<div className="bmi-scale" aria-hidden="true">
<div className="seg-under"></div><div className="seg-normal"></div><div className="seg-over"></div><div className="seg-obese"></div>
<div className="bmi-marker" id="bmiMarker"></div>
</div>
<div className="bmi-legend"><span>{"Under"}</span><span>{"Healthy"}</span><span>{"Over"}</span><span>{"Obese"}</span></div>
</div>
</div>
<p className="text-secondary small mt-3 mb-0">{"Estimates are for general information and are not medical advice. Talk with a qualified health professional about your needs."}</p>
</section>
</div>
<div className="col-lg-7">
<section className="card-li-flat" aria-labelledby="diary-title">
<div className="card-li-header">
<div>
<h2 className="h5 mb-1" id="diary-title">{"Food diary"}</h2>
<p className="text-secondary small mb-0">{"Add meals and snacks to today's log."}</p>
</div>
<button className="btn-li-outline" id="clearDiaryBtn" type="button" disabled={true}>
<i className="bi bi-trash3" aria-hidden="true"></i><span className="d-none d-sm-inline">{"Clear log"}</span>
</button>
</div>
<div className="diary-summary" aria-label="Today's totals">
<div><span id="sumCal">{"0"}</span><small>{"kcal"}</small></div>
<div><span id="sumProtein">{"0"}</span><small>{"protein g"}</small></div>
<div><span id="sumCarbs">{"0"}</span><small>{"carbs g"}</small></div>
<div><span id="sumFat">{"0"}</span><small>{"fat g"}</small></div>
</div>
<form id="foodForm" noValidate={true}>
<div className="mb-3">
<label className="form-label" htmlFor="foodName">{"Food or meal"}</label>
<input className="form-control-li" type="text" id="foodName" maxLength="100" placeholder="e.g. Greek yogurt and berries" aria-describedby="foodNameError" />
<div className="invalid-feedback" id="foodNameError"></div>
</div>
<div className="row g-3">
<div className="col-6 col-md-3">
<label className="form-label" htmlFor="foodCal">{"Calories"}</label>
<input className="form-control-li" type="number" id="foodCal" min="0" max="5000" inputMode="numeric" placeholder="kcal" aria-describedby="foodCalError" />
<div className="invalid-feedback" id="foodCalError"></div>
</div>
<div className="col-6 col-md-3">
<label className="form-label" htmlFor="foodProtein">{"Protein"}</label>
<input className="form-control-li" type="number" id="foodProtein" min="0" max="500" inputMode="decimal" placeholder="g" aria-describedby="foodProteinError" />
<div className="invalid-feedback" id="foodProteinError"></div>
</div>
<div className="col-6 col-md-3">
<label className="form-label" htmlFor="foodCarbs">{"Carbs"}</label>
<input className="form-control-li" type="number" id="foodCarbs" min="0" max="500" inputMode="decimal" placeholder="g" aria-describedby="foodCarbsError" />
<div className="invalid-feedback" id="foodCarbsError"></div>
</div>
<div className="col-6 col-md-3">
<label className="form-label" htmlFor="foodFat">{"Fat"}</label>
<input className="form-control-li" type="number" id="foodFat" min="0" max="500" inputMode="decimal" placeholder="g" aria-describedby="foodFatError" />
<div className="invalid-feedback" id="foodFatError"></div>
</div>
</div>
<button className="btn-li-primary mt-3" type="submit"><i className="bi bi-plus-lg" aria-hidden="true"></i>{"Add to diary"}</button>
</form>
<div className="mt-4">
<h3 className="h6 mb-2">{"Quick add"}</h3>
<div className="d-flex flex-wrap gap-2" id="quickAdd" aria-label="Quick add foods"></div>
</div>
<hr className="my-4" />
<div className="d-flex justify-content-between align-items-center mb-2">
<h3 className="h6 mb-0">{"Today's entries"}</h3>
<span className="text-secondary small">{"Totals update as you log"}</span>
</div>
<ul className="diary-list list-unstyled mb-0" id="diaryList" aria-live="polite"></ul>
<div className="empty-state text-center text-secondary" id="diaryEmpty">
<i className="bi bi-journal-plus fs-2 d-block mb-2" aria-hidden="true"></i>{"\n              No foods logged yet. Add a meal above to get started.\n            "}</div>
</section>
<section className="card-li-flat mt-4" aria-labelledby="nutrition-history-title">
<div className="card-li-header"><h2 className="h5 mb-0" id="nutrition-history-title">Nutrition history</h2></div>
<p className="text-secondary small">Recent daily totals and meals. Open a day to see its entries.</p>
<p className="small text-secondary" id="nutritionSaveStatus" role="status"></p>
<div id="nutritionHistory"></div>
</section>
</div>
</div>
</div>
</main>





    </div>;
}
