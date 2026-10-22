// Mount the existing tracker controller after its React page has rendered.
import { getDemoSession } from './demo-session.js';
import { todayDate } from './fitness-data.js';
import { loadNutritionHistory, saveNutritionHistory, nutritionTotals } from './nutrition-history.js';

export default function initialize() {








(function () {
  "use strict";




  var GOAL_ADJUSTMENT = { lose: -500, maintain: 0, gain: 300 };


  var AUTO_PROTEIN_PER_KG = { lose: 2.2, maintain: 1.8, gain: 2.0 };

  var GOAL_TEXT = {
    lose: "Maintenance minus 500 kcal",
    maintain: "Same as maintenance",
    gain: "Maintenance plus 300 kcal"
  };


  var LIMITS = {
    age: [15, 100],
    height: [100, 250],
    weight: [30, 300]
  };

  var RING_LENGTH = 326.73;

  var QUICK_FOODS = [
    { name: "Egg (large)", cal: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
    { name: "Chicken breast (100g)", cal: 165, protein: 31, carbs: 0, fat: 3.6 },
    { name: "White rice (1 cup)", cal: 205, protein: 4.3, carbs: 45, fat: 0.4 },
    { name: "Banana", cal: 105, protein: 1.3, carbs: 27, fat: 0.4 },
    { name: "Oats (1/2 cup)", cal: 150, protein: 5, carbs: 27, fat: 2.5 }
  ];



  var accountId = getDemoSession()?.profileId;
  var nutritionData = loadNutritionHistory(accountId);
  var diaryDate = todayDate();
  var targets = nutritionData.targets;
  var diary = nutritionData.days.find(function (day) { return day.date === diaryDate; })?.meals || [];
  var nextId = Math.max(0, ...diary.map(function (meal) { return meal.id; })) + 1;

  function saveDiary() {
    var day = { date: diaryDate, sample: false, meals: diary };
    nutritionData = { targets: targets, days: nutritionData.days.filter(function (entry) { return entry.date !== diaryDate; }).concat(day) };
    var saved = saveNutritionHistory(accountId, nutritionData);
    $('nutritionSaveStatus').textContent = saved ? '' : 'Changes could not be saved in this browser tab. Keep this page open to retain your current entries.';
    renderHistory();
  }

  function renderHistory() {
    var root = $('nutritionHistory');
    root.replaceChildren();
    var days = nutritionData.days.filter(function (day) { return day.meals.length > 0; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    if (!days.length) {
      var empty = document.createElement('p');
      empty.className = 'small text-secondary mb-0';
      empty.textContent = 'No nutrition history yet. Add a meal to start tracking.';
      root.appendChild(empty);
    }
    days.forEach(function (day) {
      var details = document.createElement('details');
      details.className = 'nutrition-history-day';
      var summary = document.createElement('summary');
      var heading = document.createElement('span');
      heading.className = 'nutrition-history-date';
      heading.textContent = (day.date === diaryDate ? 'Today · ' : '') + day.date + (day.sample ? ' · Sample' : '');
      var totals = nutritionTotals(day.meals);
      var values = document.createElement('span');
      values.className = 'nutrition-history-totals';
      values.textContent = round(totals.cal) + ' kcal · P ' + round1(totals.protein) + 'g · C ' + round1(totals.carbs) + 'g · F ' + round1(totals.fat) + 'g';
      summary.append(heading, values);
      details.appendChild(summary);
      var list = document.createElement('ul');
      list.className = 'list-unstyled mb-0';
      day.meals.forEach(function (meal) {
        var item = document.createElement('li');
        var name = document.createElement('span');
        name.textContent = meal.name;
        var macros = document.createElement('span');
        macros.className = 'nutrition-history-totals';
        macros.textContent = round(meal.cal) + ' kcal · P ' + round1(meal.protein) + 'g · C ' + round1(meal.carbs) + 'g · F ' + round1(meal.fat) + 'g';
        item.append(name, macros);
        list.appendChild(item);
      });
      details.appendChild(list);
      root.appendChild(details);
    });
  }



  function $(id) {
    return document.getElementById(id);
  }

  function round(n) {
    return Math.round(n);
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }


  function readNumber(id) {
    var raw = $(id).value.trim();
    if (raw === "") return NaN;
    return Number(raw);
  }

  function showError(inputId, message) {
    var input = $(inputId);
    var box = $(inputId + "Error");
    input.classList.add("is-invalid");
    box.textContent = message;

    box.style.display = "block";
  }

  function clearError(inputId) {
    var input = $(inputId);
    var box = $(inputId + "Error");
    input.classList.remove("is-invalid");
    box.textContent = "";
    box.style.display = "none";
  }




  function calculateBMI(weightKg, heightCm) {
    var heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
  }


  function bmiCategory(bmi) {
    if (bmi < 18.5) return "Underweight";
    if (bmi < 25) return "Healthy range";
    if (bmi < 30) return "Overweight";
    return "Obese range";
  }

  function bmiNote(bmi) {
    if (bmi < 18.5) return "Below the healthy range. A calorie surplus could help.";
    if (bmi < 25) return "Within the healthy range of 18.5 to 24.9.";
    if (bmi < 30) return "Above the healthy range. Note that BMI cannot tell muscle from fat, so a muscular person can score high.";
    return "Well above the healthy range. BMI is only a screening tool, so a professional can give you a fuller picture.";
  }




  function calculateBMR(sex, weightKg, heightCm, age) {
    var base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return sex === "male" ? base + 5 : base - 161;
  }


  function calculateTDEE(bmr, activityFactor) {
    return bmr * activityFactor;
  }





  function calculateMacros(targetCalories, weightKg, proteinPerKg, fatShare) {
    var proteinG = proteinPerKg * weightKg;
    var fatG = (targetCalories * fatShare) / 9;
    var carbsG = (targetCalories - proteinG * 4 - fatG * 9) / 4;
    return { protein: proteinG, fat: fatG, carbs: carbsG };
  }



  function validateCalculator() {
    var ok = true;
    var fields = [
      { id: "age", label: "Age", unit: "years" },
      { id: "height", label: "Height", unit: "cm" },
      { id: "weight", label: "Weight", unit: "kg" }
    ];

    fields.forEach(function (f) {
      var value = readNumber(f.id);
      var min = LIMITS[f.id][0];
      var max = LIMITS[f.id][1];
      clearError(f.id);

      if (isNaN(value)) {
        showError(f.id, f.label + " is required.");
        ok = false;
      } else if (value < min || value > max) {
        showError(f.id, "Enter " + min + " to " + max + " " + f.unit + ".");
        ok = false;
      }
    });

    return ok;
  }

  function handleCalculate(event) {
    event.preventDefault();
    if (!validateCalculator()) return;

    var sex = document.querySelector('input[name="sex"]:checked').value;
    var goal = document.querySelector('input[name="goal"]:checked').value;
    var age = readNumber("age");
    var height = readNumber("height");
    var weight = readNumber("weight");
    var activity = Number($("activity").value);
    var fatShare = Number($("fatSetting").value);
    var proteinSetting = $("proteinSetting").value;
    var proteinPerKg = proteinSetting === "auto" ? AUTO_PROTEIN_PER_KG[goal] : Number(proteinSetting);

    var bmi = calculateBMI(weight, height);
    var bmr = calculateBMR(sex, weight, height, age);
    var tdee = calculateTDEE(bmr, activity);
    var target = tdee + GOAL_ADJUSTMENT[goal];
    var macros = calculateMacros(target, weight, proteinPerKg, fatShare);


    var warnings = [];
    var minCalories = sex === "male" ? 1500 : 1200;
    if (target < minCalories) {
      warnings.push("This target is below " + minCalories + " kcal, which is generally considered too low to follow without medical supervision.");
    }
    if (macros.carbs < 0) {
      warnings.push("Your protein and fat settings use more than your calorie target, so carbs came out negative. Lower the protein per kg or the fat share.");
      macros.carbs = 0;
    }

    targets = {
      calories: round(target),
      protein: round(macros.protein),
      carbs: round(macros.carbs),
      fat: round(macros.fat)
    };

    showResults({
      bmi: bmi,
      bmr: bmr,
      tdee: tdee,
      target: target,
      goal: goal,
      macros: macros,
      warnings: warnings
    });

    updateOverview();
    saveDiary();
  }

  function showResults(r) {
    $("resultsEmpty").classList.add("d-none");
    $("resultsBody").classList.remove("d-none");


    $("bmiValue").textContent = round1(r.bmi).toFixed(1);
    $("bmiCategory").textContent = bmiCategory(r.bmi);
    $("bmiNote").textContent = bmiNote(r.bmi);

    var pos = ((Math.min(Math.max(r.bmi, 15), 40) - 15) / 25) * 100;
    $("bmiMarker").style.left = pos + "%";


    $("bmrValue").textContent = round(r.bmr);
    $("tdeeValue").textContent = round(r.tdee);
    $("targetValue").textContent = round(r.target);
    $("goalNote").textContent = GOAL_TEXT[r.goal];


    $("resProtein").textContent = round(r.macros.protein);
    $("resCarbs").textContent = round(r.macros.carbs);
    $("resFat").textContent = round(r.macros.fat);


    var total = r.macros.protein * 4 + r.macros.carbs * 4 + r.macros.fat * 9;
    var pPct = total > 0 ? (r.macros.protein * 4 / total) * 100 : 0;
    var cPct = total > 0 ? (r.macros.carbs * 4 / total) * 100 : 0;
    var fPct = total > 0 ? (r.macros.fat * 9 / total) * 100 : 0;

    $("resProteinPct").textContent = round(pPct) + "% of calories";
    $("resCarbsPct").textContent = round(cPct) + "% of calories";
    $("resFatPct").textContent = round(fPct) + "% of calories";

    $("splitProtein").style.width = pPct + "%";
    $("splitCarbs").style.width = cPct + "%";
    $("splitFat").style.width = fPct + "%";


    var warnBox = $("calcWarning");
    if (r.warnings.length > 0) {
      warnBox.textContent = r.warnings.join(" ");
      warnBox.classList.remove("d-none");
    } else {
      warnBox.classList.add("d-none");
    }
  }



  function getTotals() {
    var totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
    diary.forEach(function (item) {
      totals.calories += item.cal;
      totals.protein += item.protein;
      totals.carbs += item.carbs;
      totals.fat += item.fat;
    });
    return totals;
  }


  function setBar(name, consumed, target) {
    $(name + "Consumed").textContent = round(consumed);
    $(name + "Target").textContent = target ? target : "--";

    var bar = $(name + "Bar");
    var pct = target ? Math.min((consumed / target) * 100, 100) : 0;
    bar.style.width = pct + "%";
    bar.classList.toggle("is-over", Boolean(target) && consumed > target * 1.05);
  }

  function updateOverview() {
    var totals = getTotals();


    $("calConsumed").textContent = round(totals.calories);
    var ring = $("calRing");
    var remainingText = $("calRemaining");

    if (targets) {
      $("calTarget").textContent = targets.calories;
      var ratio = Math.min(totals.calories / targets.calories, 1);
      ring.style.strokeDashoffset = RING_LENGTH * (1 - ratio);

      var left = targets.calories - totals.calories;
      var over = left < 0;
      ring.classList.toggle("is-over", over);
      remainingText.classList.toggle("is-over", over);
      remainingText.textContent = over
        ? round(Math.abs(left)) + " kcal over your target"
        : round(left) + " kcal remaining";


      var badge = $("targetsBadge");
      badge.textContent = "Targets set";
      badge.className = "badge-li badge-primary";
    } else {
      $("calTarget").textContent = "--";
      ring.style.strokeDashoffset = RING_LENGTH;
      ring.classList.remove("is-over");
      remainingText.classList.remove("is-over");
      remainingText.textContent = "Set your targets to see what's left";
    }

    var t = targets || { protein: 0, carbs: 0, fat: 0 };
    setBar("protein", totals.protein, t.protein);
    setBar("carbs", totals.carbs, t.carbs);
    setBar("fat", totals.fat, t.fat);


    $("sumCal").textContent = round(totals.calories);
    $("sumProtein").textContent = round1(totals.protein);
    $("sumCarbs").textContent = round1(totals.carbs);
    $("sumFat").textContent = round1(totals.fat);
  }




  function readOptionalMacro(id, label) {
    clearError(id);
    var raw = $(id).value.trim();
    if (raw === "") return 0;

    var value = Number(raw);
    if (isNaN(value) || value < 0 || value > 500) {
      showError(id, label + " must be between 0 and 500 g.");
      return null;
    }
    return value;
  }

  function validateFood() {
    var ok = true;


    clearError("foodName");
    var name = $("foodName").value.trim();
    if (name === "") {
      showError("foodName", "Enter a food name.");
      ok = false;
    }


    clearError("foodCal");
    var cal = readNumber("foodCal");
    if (isNaN(cal)) {
      showError("foodCal", "Calories are required.");
      ok = false;
    } else if (cal < 0 || cal > 5000) {
      showError("foodCal", "Enter 0 to 5000 kcal.");
      ok = false;
    }


    var protein = readOptionalMacro("foodProtein", "Protein");
    var carbs = readOptionalMacro("foodCarbs", "Carbs");
    var fat = readOptionalMacro("foodFat", "Fat");
    if (protein === null || carbs === null || fat === null) ok = false;

    if (!ok) return null;
    return { name: name, cal: cal, protein: protein, carbs: carbs, fat: fat };
  }

  function addFood(food) {
    diary.push({
      id: nextId++,
      name: food.name,
      cal: food.cal,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat
    });
    renderDiary();
    updateOverview();
    saveDiary();
  }

  function removeFood(id) {
    diary = diary.filter(function (item) {
      return item.id !== id;
    });
    renderDiary();
    updateOverview();
    saveDiary();
  }

  function handleFoodSubmit(event) {
    event.preventDefault();
    var food = validateFood();
    if (!food) return;

    addFood(food);
    $("foodForm").reset();
    $("foodName").focus();
  }

  function renderDiary() {
    var list = $("diaryList");
    list.innerHTML = "";

    $("diaryEmpty").classList.toggle("d-none", diary.length > 0);
    $("clearDiaryBtn").disabled = diary.length === 0;

    diary.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "diary-item";

      var info = document.createElement("div");
      var nameEl = document.createElement("div");
      nameEl.className = "diary-name";
      nameEl.textContent = item.name;
      var meta = document.createElement("div");
      meta.className = "diary-meta";
      meta.textContent = "P " + round1(item.protein) + "g  ·  C " + round1(item.carbs) + "g  ·  F " + round1(item.fat) + "g";
      info.appendChild(nameEl);
      info.appendChild(meta);

      var right = document.createElement("div");
      right.className = "d-flex align-items-center gap-2";
      var kcal = document.createElement("span");
      kcal.className = "diary-kcal";
      kcal.textContent = round(item.cal) + " kcal";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-li-ghost remove-btn";
      btn.setAttribute("aria-label", "Remove " + item.name);
      btn.innerHTML = '<i class="bi bi-x-lg"></i>';
      btn.addEventListener("click", function () {
        removeFood(item.id);
      });
      right.appendChild(kcal);
      right.appendChild(btn);

      li.appendChild(info);
      li.appendChild(right);
      list.appendChild(li);
    });
  }

  function renderQuickAdd() {
    var box = $("quickAdd");
    QUICK_FOODS.forEach(function (food) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = "+ " + food.name;
      chip.addEventListener("click", function () {
        addFood(food);
      });
      box.appendChild(chip);
    });
  }



  function init() {
    $("calcForm").addEventListener("submit", handleCalculate);
    $("foodForm").addEventListener("submit", handleFoodSubmit);
    $("clearDiaryBtn").addEventListener("click", function () {
      diary = [];
      renderDiary();
      updateOverview();
      saveDiary();
    });


    ["age", "height", "weight", "foodName", "foodCal", "foodProtein", "foodCarbs", "foodFat"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        clearError(id);
      });
    });

    renderQuickAdd();
    renderDiary();
    updateOverview();
    renderHistory();
  }

  init();
})();

}
