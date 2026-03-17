const eventBody = document.querySelector("#event-body");
const eventSummary = document.querySelector("#event-summary");

const majorEvents = [
  { year: 1989, title: "平成が始まる" },
  { year: 1995, title: "阪神・淡路大震災" },
  { year: 2001, title: "東京ディズニーシー開園" },
  { year: 2008, title: "iPhone 3G が日本で発売" },
  { year: 2011, title: "東日本大震災" },
  { year: 2019, title: "令和が始まる" },
  { year: 2020, title: "東京オリンピック延期決定" },
  { year: 2021, title: "東京オリンピック開催" },
  { year: 2023, title: "WBCで日本が優勝" },
  { year: 2024, title: "新紙幣が発行される" },
];

function getParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    year: Number(params.get("year")) || 1998,
    month: Number(params.get("month")) || 4,
  };
}

function getAgeAtEvent(birthYear, birthMonth, eventYear) {
  return birthMonth <= 3 ? eventYear - birthYear - 1 : eventYear - birthYear;
}

function renderEvents() {
  const { year, month } = getParams();

  eventSummary.textContent = `${year}年 ${month}月生まれの人が、各出来事のとき何歳だったかを表示しています。`;

  const rows = majorEvents
    .filter((item) => item.year >= year)
    .map((item) => {
      const age = getAgeAtEvent(year, month, item.year);
      return `
        <tr>
          <td>${item.year}年</td>
          <td>${age}歳ごろ</td>
          <td>${item.title}</td>
        </tr>
      `;
    });

  eventBody.innerHTML =
    rows.join("") ||
    `
      <tr>
        <td colspan="3">表示できる出来事がありません。</td>
      </tr>
    `;
}

renderEvents();
