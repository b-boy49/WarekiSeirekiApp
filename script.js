const eras = [
  { key: "reiwa", label: "令和", start: new Date(2019, 4, 1), end: null },
  { key: "heisei", label: "平成", start: new Date(1989, 0, 8), end: new Date(2019, 3, 30) },
  { key: "showa", label: "昭和", start: new Date(1926, 11, 25), end: new Date(1989, 0, 7) },
  { key: "taisho", label: "大正", start: new Date(1912, 6, 30), end: new Date(1926, 11, 24) },
  { key: "meiji", label: "明治", start: new Date(1868, 8, 8), end: new Date(1912, 6, 29) },
];

const westernForm = document.querySelector("#western-form");
const japaneseForm = document.querySelector("#japanese-form");
const westernYearInput = document.querySelector("#western-year");
const westernMonthInput = document.querySelector("#western-month");
const westernDayInput = document.querySelector("#western-day");
const westernResult = document.querySelector("#western-result");
const eraSelect = document.querySelector("#era-select");
const eraYearInput = document.querySelector("#era-year");
const eraMonthInput = document.querySelector("#era-month");
const eraDayInput = document.querySelector("#era-day");
const japaneseResult = document.querySelector("#japanese-result");
const lookupBody = document.querySelector("#lookup-body");
const tableSearch = document.querySelector("#table-search");
const rangeSelect = document.querySelector("#range-select");
const eraButtons = Array.from(document.querySelectorAll(".era-button"));
const eraPeriod = document.querySelector("#era-period");
const mobilePickerQuery = window.matchMedia("(max-width: 640px)");
const numberInputs = [westernYearInput, westernMonthInput, westernDayInput, eraYearInput, eraMonthInput, eraDayInput];

const today = new Date();
let activeMobilePicker = null;

function getSeasonFromMonth(month) {
  if (month >= 3 && month <= 5) {
    return "spring";
  }

  if (month >= 6 && month <= 8) {
    return "summer";
  }

  if (month >= 9 && month <= 11) {
    return "autumn";
  }

  return "winter";
}

function applySeason(month) {
  document.body.dataset.season = getSeasonFromMonth(month);
}

function normalizeDate(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatDate(date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatYearMonth(date) {
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

function getAgeApprox(year) {
  return new Date().getFullYear() - year;
}

function getEraByDate(date) {
  const target = normalizeDate(date);
  return eras.find((era) => target >= era.start && (!era.end || target <= era.end));
}

function getEraByKey(key) {
  return eras.find((era) => era.key === key);
}

function formatJapaneseDate(date) {
  const era = getEraByDate(date);
  if (!era) {
    return null;
  }

  const year = date.getFullYear() - era.start.getFullYear() + 1;
  return `${era.label}${year === 1 ? "元" : year}年${date.getMonth() + 1}月${date.getDate()}日`;
}

function formatEraYear(year) {
  const era = getEraByDate(new Date(year, 0, 1));
  if (!era) {
    return "";
  }

  const eraYear = year - era.start.getFullYear() + 1;
  return `${era.label}${eraYear === 1 ? "元" : eraYear}年`;
}

function getWesternDateFromEra(eraKey, year, month, day) {
  const era = getEraByKey(eraKey);
  if (!era) {
    return { error: "元号が見つかりません。" };
  }

  const westernYear = era.start.getFullYear() + year - 1;
  const date = new Date(westernYear, month - 1, day);
  if (date.getFullYear() !== westernYear || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return { error: "存在しない日付です。" };
  }

  const normalized = normalizeDate(date);
  const eraMatch = getEraByDate(normalized);
  if (!eraMatch || eraMatch.key !== eraKey) {
    return { error: "その日付は選択した元号の範囲外です。" };
  }

  return { date: normalized, era };
}

function isMobilePickerEnabled() {
  return mobilePickerQuery.matches;
}

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

function getMaxEraYear(eraKey) {
  const era = getEraByKey(eraKey);
  if (!era) {
    return 1;
  }

  const eraEnd = era.end ?? today;
  return eraEnd.getFullYear() - era.start.getFullYear() + 1;
}

function getApproxWesternYearForEraInput() {
  const era = getEraByKey(eraSelect.value);
  const eraYear = Number(eraYearInput.value) || 1;
  return era ? era.start.getFullYear() + eraYear - 1 : today.getFullYear();
}

function getOptionsForInput(input) {
  if (input === westernYearInput) {
    return Array.from({ length: 2100 - 1868 + 1 }, (_, index) => 2100 - index);
  }

  if (input === westernMonthInput || input === eraMonthInput) {
    return Array.from({ length: 12 }, (_, index) => index + 1);
  }

  if (input === westernDayInput) {
    const year = Number(westernYearInput.value) || today.getFullYear();
    const month = Number(westernMonthInput.value) || today.getMonth() + 1;
    return Array.from({ length: getDaysInMonth(year, month) }, (_, index) => index + 1);
  }

  if (input === eraYearInput) {
    return Array.from({ length: getMaxEraYear(eraSelect.value) }, (_, index) => index + 1);
  }

  if (input === eraDayInput) {
    const westernYear = getApproxWesternYearForEraInput();
    const month = Number(eraMonthInput.value) || today.getMonth() + 1;
    return Array.from({ length: getDaysInMonth(westernYear, month) }, (_, index) => index + 1);
  }

  return [];
}

function closeMobilePicker() {
  if (!activeMobilePicker) {
    return;
  }

  activeMobilePicker.input.classList.remove("mobile-picker-active");
  activeMobilePicker.field.classList.remove("field--picker-open");
  activeMobilePicker.picker.remove();
  activeMobilePicker = null;
}

function openMobilePicker(input, forceRefresh = false) {
  if (!isMobilePickerEnabled()) {
    return;
  }

  const field = input.closest(".field");
  if (!field) {
    return;
  }

  if (!forceRefresh && activeMobilePicker?.input === input) {
    return;
  }

  closeMobilePicker();

  const picker = document.createElement("div");
  picker.className = "mobile-number-picker";
  picker.setAttribute("role", "listbox");

  const currentValue = Number(input.value);
  const options = getOptionsForInput(input);

  options.forEach((value) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "mobile-number-picker__option";
    option.textContent = String(value);
    option.dataset.value = String(value);

    if (value === currentValue) {
      option.classList.add("is-selected");
    }

    option.addEventListener("click", () => {
      input.value = String(value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      closeMobilePicker();
    });

    picker.append(option);
  });

  field.append(picker);
  field.classList.add("field--picker-open");
  input.classList.add("mobile-picker-active");
  activeMobilePicker = { input, field, picker };

  requestAnimationFrame(() => {
    picker.classList.add("is-open");
    picker.querySelector(".is-selected")?.scrollIntoView({ block: "center" });
  });
}

function syncMobilePickerMode() {
  const enableMobilePicker = isMobilePickerEnabled();

  numberInputs.forEach((input) => {
    input.readOnly = enableMobilePicker;
    input.inputMode = enableMobilePicker ? "none" : "numeric";
  });

  if (!enableMobilePicker) {
    closeMobilePicker();
  }
}

function attachMobilePicker(input) {
  input.addEventListener("focus", () => {
    if (isMobilePickerEnabled()) {
      openMobilePicker(input);
    }
  });

  input.addEventListener("click", (event) => {
    if (!isMobilePickerEnabled()) {
      return;
    }

    event.preventDefault();
    openMobilePicker(input);
  });
}

function setResult(element, title, message, isError = false) {
  element.classList.toggle("result-box--error", isError);
  element.innerHTML = `<strong>${title}</strong><div>${message}</div>`;
}

function renderEraPeriod(eraKey) {
  const era = getEraByKey(eraKey);
  if (!era) {
    return;
  }

  eraButtons.forEach((button) => {
    button.classList.toggle("era-button--active", button.dataset.era === eraKey);
  });

  eraPeriod.innerHTML = `
    <strong>${era.label}</strong>
    <span>${formatYearMonth(era.start)}から${era.end ? `${formatYearMonth(era.end)}まで` : "現在まで"}</span>
  `;
}

function openEducationPage(year) {
  const params = new URLSearchParams({
    year: String(year),
    month: String(today.getMonth() + 1),
  });
  window.location.href = `education-year.html?${params.toString()}`;
}

function renderLookupTable() {
  const searchText = tableSearch.value.trim().toLowerCase();
  const rangeYears = Number(rangeSelect.value);
  const currentYear = new Date().getFullYear();
  const startYear = currentYear - rangeYears + 1;
  const rows = [];
  let previousEraKey = "";

  for (let year = currentYear; year >= startYear; year -= 1) {
    const era = getEraByDate(new Date(year, 0, 1));
    const eraYearLabel = formatEraYear(year);
    if (!eraYearLabel) {
      continue;
    }

    const searchSource = `${year} ${eraYearLabel}`.toLowerCase();
    if (searchText && !searchSource.includes(searchText)) {
      continue;
    }

    if (era && era.key !== previousEraKey) {
      rows.push(`
        <tr class="era-divider-row">
          <td colspan="3">
            <div class="era-divider">
              <strong>${era.label}</strong>
              <span>${formatYearMonth(era.start)}から${era.end ? `${formatYearMonth(era.end)}まで` : "現在まで"}</span>
            </div>
          </td>
        </tr>
      `);
      previousEraKey = era.key;
    }

    rows.push(`
      <tr class="lookup-row" data-year="${year}" tabindex="0" role="button" aria-label="${year}年の学歴年目安ページを開く">
        <td><a class="year-link" href="education-year.html?year=${year}&month=${today.getMonth() + 1}" data-year="${year}">${year}年</a></td>
        <td><span class="pill">${eraYearLabel}</span></td>
        <td>${getAgeApprox(year)}歳前後</td>
      </tr>
    `);
  }

  lookupBody.innerHTML =
    rows.join("") ||
    `
      <tr>
        <td colspan="3">条件に合う年が見つかりませんでした。</td>
      </tr>
    `;
}

function setupWheelNumberInput(input) {
  input.addEventListener("click", () => {
    input.focus();
    input.select();
  });

  input.addEventListener(
    "wheel",
    (event) => {
      if (document.activeElement !== input) {
        return;
      }

      event.preventDefault();

      const step = Number(input.step) || 1;
      const min = input.min === "" ? Number.NEGATIVE_INFINITY : Number(input.min);
      const max = input.max === "" ? Number.POSITIVE_INFINITY : Number(input.max);
      const baseValue = input.value === "" ? (Number.isFinite(min) ? min : 1) : Number(input.value);
      const nextValue = event.deltaY < 0 ? baseValue + step : baseValue - step;
      const shouldWrapMonth = input === westernMonthInput || input === eraMonthInput;
      let clampedValue = Math.min(max, Math.max(min, nextValue));

      if (shouldWrapMonth) {
        if (nextValue > max) {
          clampedValue = min;
        } else if (nextValue < min) {
          clampedValue = max;
        }
      }

      input.value = String(clampedValue);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    },
    { passive: false },
  );
}

westernForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const year = Number(westernYearInput.value);
  const month = Number(westernMonthInput.value);
  const day = Number(westernDayInput.value);

  if (!year || !month || !day) {
    setResult(westernResult, "入力エラー", "年・月・日を入力してください。", true);
    return;
  }

  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    setResult(westernResult, "変換できません", "存在しない日付です。", true);
    return;
  }

  const japaneseDate = formatJapaneseDate(date);
  if (!japaneseDate) {
    setResult(westernResult, "変換できません", "明治以降の日付を入力してください。", true);
    return;
  }

  setResult(westernResult, "変換結果", `${formatDate(date)} は <strong>${japaneseDate}</strong> です。`);
});

japaneseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const eraYear = Number(eraYearInput.value);
  const month = Number(eraMonthInput.value);
  const day = Number(eraDayInput.value);

  if (!eraYear || !month || !day) {
    setResult(japaneseResult, "入力エラー", "元号・年・月・日を入力してください。", true);
    return;
  }

  const converted = getWesternDateFromEra(eraSelect.value, eraYear, month, day);
  if (converted.error) {
    setResult(japaneseResult, "変換できません", converted.error, true);
    return;
  }

  setResult(
    japaneseResult,
    "変換結果",
    `${converted.era.label}${eraYear === 1 ? "元" : eraYear}年${month}月${day}日 は <strong>${formatDate(converted.date)}</strong> です。`,
  );
});

lookupBody.addEventListener("click", (event) => {
  const row = event.target.closest(".lookup-row");
  if (!row) {
    return;
  }

  const year = Number(row.dataset.year);
  if (!event.target.closest(".year-link")) {
    openEducationPage(year);
  }
});

lookupBody.addEventListener("keydown", (event) => {
  const row = event.target.closest(".lookup-row");
  if (!row) {
    return;
  }

  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openEducationPage(Number(row.dataset.year));
  }
});

eraButtons.forEach((button) => {
  button.addEventListener("click", () => {
    renderEraPeriod(button.dataset.era);
  });
});

document.addEventListener("pointerdown", (event) => {
  if (!activeMobilePicker) {
    return;
  }

  if (!activeMobilePicker.field.contains(event.target)) {
    closeMobilePicker();
  }
});

mobilePickerQuery.addEventListener("change", syncMobilePickerMode);

numberInputs.forEach(attachMobilePicker);

tableSearch.addEventListener("input", renderLookupTable);
rangeSelect.addEventListener("change", renderLookupTable);
westernMonthInput.addEventListener("input", () => {
  applySeason(Number(westernMonthInput.value) || today.getMonth() + 1);

  if (activeMobilePicker?.input === westernDayInput) {
    openMobilePicker(westernDayInput, true);
  }
});
eraMonthInput.addEventListener("input", () => {
  applySeason(Number(eraMonthInput.value) || today.getMonth() + 1);

  if (activeMobilePicker?.input === eraDayInput) {
    openMobilePicker(eraDayInput, true);
  }
});
westernYearInput.addEventListener("input", () => {
  if (activeMobilePicker?.input === westernDayInput) {
    openMobilePicker(westernDayInput, true);
  }
});
eraYearInput.addEventListener("input", () => {
  if (activeMobilePicker?.input === eraDayInput) {
    openMobilePicker(eraDayInput, true);
  }
});
eraSelect.addEventListener("change", () => {
  if (activeMobilePicker?.input === eraYearInput) {
    openMobilePicker(eraYearInput, true);
    return;
  }

  if (activeMobilePicker?.input === eraDayInput) {
    openMobilePicker(eraDayInput, true);
  }
});

setupWheelNumberInput(westernYearInput);
setupWheelNumberInput(westernMonthInput);
setupWheelNumberInput(westernDayInput);
setupWheelNumberInput(eraYearInput);
setupWheelNumberInput(eraMonthInput);
setupWheelNumberInput(eraDayInput);

westernYearInput.value = "1998";
westernMonthInput.value = String(today.getMonth() + 1);
westernDayInput.value = String(today.getDate());
eraSelect.value = "heisei";
eraYearInput.value = "10";
eraMonthInput.value = String(today.getMonth() + 1);
eraDayInput.value = String(today.getDate());

setResult(westernResult, "使い方", "西暦の年・月・日を入力、またはスクロールで変更すると変換できます。");
setResult(japaneseResult, "使い方", "和暦の年・月・日を入力、またはスクロールで変更すると変換できます。");

applySeason(today.getMonth() + 1);
renderEraPeriod("reiwa");
renderLookupTable();
syncMobilePickerMode();
