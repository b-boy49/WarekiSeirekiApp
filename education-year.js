const educationBirthMonth = document.querySelector("#education-birth-month");
const educationPageResult = document.querySelector("#education-page-result");
const educationSummaryPage = document.querySelector("#education-summary-page");
const educationEventButton = document.querySelector("#education-event-button");

const eras = [
  { key: "reiwa", label: "令和", start: new Date(2019, 4, 1), end: null },
  { key: "heisei", label: "平成", start: new Date(1989, 0, 8), end: new Date(2019, 3, 30) },
  { key: "showa", label: "昭和", start: new Date(1926, 11, 25), end: new Date(1989, 0, 7) },
  { key: "taisho", label: "大正", start: new Date(1912, 6, 30), end: new Date(1926, 11, 24) },
  { key: "meiji", label: "明治", start: new Date(1868, 8, 8), end: new Date(1912, 6, 29) },
];

function getEraByDate(date) {
  return eras.find((era) => date >= era.start && (!era.end || date <= era.end));
}

function formatEraYear(year) {
  const era = getEraByDate(new Date(year, 0, 1));
  if (!era) {
    return "";
  }

  const eraYear = year - era.start.getFullYear() + 1;
  return `${era.label}${eraYear === 1 ? "元" : eraYear}年`;
}

function getParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    year: Number(params.get("year")) || 1998,
    month: Number(params.get("month")) || 4,
  };
}

function createSchoolYearList(birthYear, birthMonth) {
  const isEarlyBirth = birthMonth <= 3;
  const schoolStartYear = birthYear + 7 - (isEarlyBirth ? 1 : 0);
  const highSchoolEntrance = schoolStartYear + 9;
  const highSchoolGraduation = highSchoolEntrance + 3;
  const universityEntrance = highSchoolGraduation;
  const universityGraduation = universityEntrance + 4;
  const driversLicenseYear = birthYear + 18;

  return [
    { label: "高校入学", year: highSchoolEntrance },
    { label: "高校卒業", year: highSchoolGraduation },
    { label: "大学入学", year: universityEntrance },
    { label: "大学卒業", year: universityGraduation },
    { label: "運転免許取得", year: driversLicenseYear },
  ];
}

function renderEducationPage() {
  const { year } = getParams();
  const month = Number(educationBirthMonth.value);
  const schoolYears = createSchoolYearList(year, month);

  educationSummaryPage.textContent = `${year}年 ${month}月生まれの人向けに、履歴書で使いやすい年表を表示しています。`;

  educationPageResult.innerHTML = `
    <div class="education-summary">
      <strong>${year}年 ${month}月生まれ</strong>
      <span>${month <= 3 ? "早生まれ" : "通常学年"}として計算</span>
    </div>
    <ul class="education-list">
      ${schoolYears
        .map(
          (item) => `
            <li>
              <span>${item.label}</span>
              <strong>${item.year}年 / ${formatEraYear(item.year)}</strong>
            </li>
          `,
        )
        .join("")}
    </ul>
    <p class="education-note">
      運転免許取得は18歳到達年を基準にした参考表示です。実際の取得時期は教習所入校時期などで前後します。
    </p>
  `;
}

educationBirthMonth.value = String(getParams().month);
educationBirthMonth.addEventListener("change", renderEducationPage);
educationEventButton.addEventListener("click", () => {
  const { year } = getParams();
  const month = Number(educationBirthMonth.value);
  window.location.href = `event-table.html?year=${year}&month=${month}`;
});

renderEducationPage();
