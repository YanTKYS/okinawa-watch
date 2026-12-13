"use strict";
let articles = [];
let policy;
let filter = "すべて";
let renderedDay = null;
const $ = (id) => document.getElementById(id);
const display = OkinawaDisplay;
const FILTERS = ["すべて", "今だけ", "お得", "発見", "催し（日付未確認）"];
const LOG_URL = "https://github.com/YanTKYS/okinawa-watch/actions/workflows/collect.yml";
const todayJST = () => display.day(new Date().toISOString());
function dateLabel(value) {
  const day = display.day(value);
  return day ? day.replaceAll("-", "/") : "未確認";
}
function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}
function originalLink(article) {
  try {
    const url = new URL(article.url);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    const link = element("a", article.title);
    link.href = url.href;
    return link;
  } catch { return null; }
}
function hiddenReason(state) {
  if (state.hidden_reason === "confirmed_ended") return "確認できた終了日を経過";
  if (state.hidden_reason === "freshness_unknown") return "公開日・初回取得日が不明で、掲載の新しさを確認できない";
  const basis = state.reference_kind === "published" ? "公開日" : "初回取得日";
  return `${basis} ${dateLabel(state.reference_date)} から${state.age_days}日経過（通常表示は${policy.unverified_max_age_days}日以内）。開催日・期限は未確認`;
}
function cardFor({ article, state }) {
  const link = originalLink(article);
  if (!link) return null;
  const li = element("li");
  // 通常表示から外された情報を、利用者の操作で表示している場合だけ印を付ける（注意帯の移動先）。
  if (state.hidden_reason) li.dataset.hold = state.hidden_reason === "confirmed_ended" ? "ended" : "older";
  const card = element("article", null, state.status === "ended" ? "ended" : "");
  const facts = element("dl", null, "article-facts");
  const context = element("div", null, "fact-row");
  const meta = element("dd");
  context.append(element("dt", "分類・地域"), meta);
  article.labels.forEach(label => meta.append(element("span", label, `tag ${label === "お得" ? "deal" : ""}`)));
  meta.append(element("span", article.topic), element("span", article.region || "地域未特定"));
  const states = {
    unverified_event: "開催日未確認", unverified_deadline: "期限未確認",
    upcoming: "開催・開始予定（日付確認済み）", confirmed: "開催日・期限確認済み", ended: "終了日経過"
  };
  const h3 = element("h3");
  const mark = element("span", " ↗", "link-mark");
  mark.setAttribute("aria-hidden", "true");
  link.append(mark);
  h3.append(link);
  card.append(h3);
  if (states[state.status]) {
    card.append(element("p", states[state.status], `article-status tag ${state.unverified ? "unverified" : "verified"}`));
  }
  const origin = element("div", null, "fact-row");
  origin.append(element("dt", "情報源"), element("dd", article.source_name));
  const dates = element("div", null, "fact-row");
  const source = element("dd");
  dates.append(element("dt", "日付"), source);
  if (article.published_at) {
    const time = element("time", `公開 ${dateLabel(article.published_at)}`);
    time.dateTime = article.published_at;
    source.append(time);
  } else source.append(element("span", "公開日不明"));
  const collected = element("time", `初回取得 ${dateLabel(article.collected_at)}`);
  if (article.collected_at) collected.dateTime = article.collected_at;
  source.append(collected);
  facts.append(context, origin, dates);
  card.append(facts);
  if (state.unverified) card.append(element("p", `${state.event ? "開催日" : "期限"}は未確認です。公開日・初回取得日は${state.event ? "開催日" : "期限"}を示しません。最新情報は元記事でご確認ください。`, "freshness"));
  if (article.timing) {
    const start = article.timing.start;
    const end = article.timing.end;
    const period = start === end ? dateLabel(end) : start ? `${dateLabel(start)}〜${dateLabel(end)}` : `${dateLabel(end)}まで`;
    card.append(element("p", `${period} · 開催日・期限（タイトルで確認）`, "deadline"));
  }
  if (state.hidden_reason && state.hidden_reason !== "confirmed_ended") card.append(element("p", `過去掲載・鮮度未確認：${hiddenReason(state)}`, "freshness"));
  if (article.provenance === "manual_research") card.append(element("span", "手動調査サンプル", "sample-label"));
  li.append(card);
  return li;
}
function setFilter(value) {
  filter = FILTERS.includes(value) ? value : "すべて";
  document.querySelectorAll("[data-filter]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === filter)));
}
function selectFilter(value) {
  setFilter(value);
  render();
  saveURL();
}
// 分類・分野・過去情報のチェックをURLに保存し、再読み込み・共有・戻る/進むで同じ一覧を開けるようにする。
function urlFor() {
  const params = new URLSearchParams();
  if (filter !== "すべて") params.set("filter", filter);
  if ($("topic").value) params.set("topic", $("topic").value);
  if ($("expired").checked) params.set("ended", "1");
  if ($("older").checked) params.set("older", "1");
  const query = params.toString();
  return location.pathname + (query ? `?${query}` : "") + location.hash;
}
function saveURL() {
  const url = urlFor();
  if (url !== location.pathname + location.search + location.hash) history.pushState(null, "", url);
}
function readURL() {
  const params = new URLSearchParams(location.search);
  setFilter(params.get("filter") || "すべて");
  const topic = params.get("topic") || "";
  $("topic").value = [...$("topic").options].some(o => o.value === topic) ? topic : "";
  $("expired").checked = params.get("ended") === "1";
  $("older").checked = params.get("older") === "1";
}
// 元記事から戻ったとき、移動前の位置と記事リンクへ戻す（ブラウザが画面を保持していない場合）。
function restoreReading() {
  const saved = history.state;
  if (!saved || typeof saved.scroll !== "number") return;
  window.scrollTo(0, saved.scroll);
  const link = [...document.querySelectorAll("#articles h3 a")].find(a => a.href === saved.article);
  if (link) link.focus({ preventScroll: true });
}
// 注意帯：既存の表示判定（state.status / state.hidden_reason）を数え、理由と既存の導線を一組にして示す。
// 緊急度や重要度は推定しない。並びは既存の表示順（通常表示 → 古い掲載 → 終了日経過）のまま。該当がなければ帯を出さない。
const ATTENTION = [
  {
    kind: "events", title: "日付未確認の催し", lead: "日付未確認の催しを", action: "表示",
    match: state => !state.hidden_reason && state.status === "unverified_event",
    reason: () => "開催日を確認できていません。年などは補わず、開催中とは限りません。"
  },
  {
    kind: "older", title: "古い・掲載日不明の未確認情報", lead: "古い掲載情報へ", action: "移動",
    match: state => state.hidden_reason === "old_unverified" || state.hidden_reason === "freshness_unknown",
    reason: () => `公開日（不明なら初回取得日）から${policy.unverified_max_age_days}日超、または掲載日不明です。通常表示から外しており、終了を意味しません。`
  },
  {
    kind: "ended", title: "終了日を経過した情報", lead: "終了日経過の情報へ", action: "移動",
    match: state => state.hidden_reason === "confirmed_ended",
    reason: () => "確認できた終了日を過ぎています。通常表示から外しています。"
  }
];
function attentionAction(kind) {
  if (kind === "events") {
    $("topic").value = ""; // 件数と同じ範囲を開くため、分野の絞り込みは外す
    selectFilter("催し（日付未確認）");
    return;
  }
  // 通常表示から外した情報は、対象が必ず含まれる「すべて」で、既存のチェックを入れて開く。
  setFilter("すべて");
  $("topic").value = "";
  $(kind === "ended" ? "expired" : "older").checked = true;
  render();
  saveURL();
  const target = document.querySelector(`#articles li[data-hold="${kind}"] h3 a`);
  if (target) target.focus();
}
// 理由は削除せず、狭い幅では既定で閉じる（種類名のボタンで開く）。利用者が開閉した状態は再描画後も保つ。
const narrowQuery = window.matchMedia("(max-width: 599px)");
const reasonChoice = {};
const reasonOpen = kind => reasonChoice[kind] ?? !narrowQuery.matches;
function renderAttention(entries) {
  const active = document.activeElement?.dataset;
  const kept = active?.attention ? `[data-attention="${active.attention}"]`
    : active?.attentionToggle ? `[data-attention-toggle="${active.attentionToggle}"]` : null;
  const items = ATTENTION.map(item => ({ ...item, count: entries.filter(entry => item.match(entry.state)).length }))
    .filter(item => item.count > 0);
  $("attention").hidden = items.length === 0;
  $("attention-list").replaceChildren(...items.map(item => {
    const li = element("li", null, "attention-item");
    li.dataset.kind = item.kind;
    const count = element("p", null, "attention-count");
    count.append(element("strong", String(item.count)), element("span", "件"));
    const reason = element("p", item.reason(), "attention-reason");
    reason.id = `attention-${item.kind}-reason`;
    reason.hidden = !reasonOpen(item.kind);
    const kind = element("h3", null, "attention-kind");
    const toggle = element("button", null, "attention-toggle");
    toggle.type = "button";
    toggle.dataset.attentionToggle = item.kind;
    toggle.setAttribute("aria-expanded", String(!reason.hidden));
    toggle.setAttribute("aria-controls", reason.id);
    toggle.append(element("span", item.title), element("span", "理由", "attention-hint"));
    toggle.addEventListener("click", () => {
      reasonChoice[item.kind] = reason.hidden;
      reason.hidden = !reasonChoice[item.kind];
      toggle.setAttribute("aria-expanded", String(!reason.hidden));
    });
    kind.append(toggle);
    const button = element("button", null, "attention-action");
    button.type = "button";
    button.dataset.attention = item.kind;
    button.setAttribute("aria-describedby", reason.id);
    if (item.kind === "events") { // 既存の分類ボタンと同じく、選択中は印と文字で示す
      button.setAttribute("aria-pressed", String(filter === "催し（日付未確認）"));
      const mark = element("span", "✓", "selection-mark");
      mark.setAttribute("aria-hidden", "true");
      button.append(mark);
    }
    // 狭い幅では「表示」「移動」だけを見せる。先頭の語は視覚的に隠すだけで、読み上げ・アクセシブルネームには残る。
    button.append(element("span", item.lead, "attention-lead"), document.createTextNode(item.action));
    button.addEventListener("click", () => attentionAction(item.kind));
    li.append(count, kind, button, reason);
    return li;
  }));
  // 離れた位置にあるチェックにも、同じ理由と件数を添える。
  for (const [id, kind] of [["expired", "ended"], ["older", "older"]]) {
    const item = items.find(entry => entry.kind === kind);
    $(`${id}-count`).textContent = item ? `（${item.count}件）` : "";
    if (item) $(id).setAttribute("aria-describedby", `attention-${kind}-reason`);
    else $(id).removeAttribute("aria-describedby");
  }
  if (kept) document.querySelector(kept)?.focus({ preventScroll: true });
}
function render() {
  renderedDay = todayJST();
  const entries = display.entries(articles, policy);
  const visible = entries.filter(entry => display.visible(entry, {
    filter, topic: $("topic").value, includeEnded: $("expired").checked, includeOlder: $("older").checked
  }));
  $("count").textContent = `${visible.length}件`;
  $("empty").hidden = visible.length > 0;
  $("empty").textContent = !articles.length ? "収集できた記事はまだありません。取得先の確認・収集が完了すると、ここに表示されます。"
    : filter === "今だけ" ? "この条件に合う日付確認済みの情報はありません。開催日未確認の催しは、別の入口から探せます。"
    : "この条件に合う情報はありません。分類や分野、過去掲載の表示を変えてみてください。";
  $("empty-events").hidden = !articles.length || filter !== "今だけ" || visible.length > 0;
  $("filter-help").textContent = filter === "催し（日付未確認）"
    ? `開催日は未確認の催しです。通常は公開日（不明なら初回取得日）から${policy.unverified_max_age_days}日以内を表示します。開催中を保証しません。`
    : "「今だけ」は日付確認済み。「催し（日付未確認）」では、年などを補わずに掲載の新しい催しを探せます。";
  // 再描画で記事リンクのフォーカスを失わないよう、同じ記事が残っていればそこへ戻す。
  const focused = document.activeElement?.closest?.("#articles li") ? document.activeElement.href : null;
  $("articles").replaceChildren(...visible.map(cardFor).filter(Boolean));
  if (focused) {
    const link = [...document.querySelectorAll("#articles h3 a")].find(a => a.href === focused);
    if (link) link.focus({ preventScroll: true });
    else $("results").focus({ preventScroll: true }); // 対象が非表示になった場合は一覧の先頭へ
  }
  renderAttention(entries);
  const hidden = entries.filter(entry => entry.state.hidden_reason);
  $("visibility-summary").textContent = `通常表示から外す情報・理由（${hidden.length}件）`;
  $("visibility-log").replaceChildren(...hidden.map(({ article, state }) => {
    const li = element("li");
    const link = originalLink(article);
    if (link) li.append(link);
    li.append(element("p", hiddenReason(state), "freshness"));
    return li;
  }));
}
async function init() {
  try {
    const response = await fetch("articles.json", { cache: "no-store" });
    if (!response.ok) throw new Error("data_unavailable");
    const data = await response.json();
    articles = data.articles;
    policy = data.display_policy;
    $("freshness-help").textContent = `日付未確認の催しや期間限定の話題は、公開日（不明なら初回取得日）から${policy.unverified_max_age_days}日以内を通常表示します。古い・掲載日不明の情報はチェックで表示でき、理由も確認できます。表示を増やすと、過去掲載の情報は通常の情報より後に並びます。`;
    $("updated").textContent = data.updated_at ? `一覧更新 ${dateLabel(data.updated_at)}（日本時間） · 表示区分ごとの新着順` : "自動収集はまだ完了していません。";
    if (data.sample_mode) {
      $("notice").dataset.kind = "sample";
      $("notice").hidden = false;
      $("notice").textContent = "手動で公開ページを確認した調査サンプルです。自動収集の成功を示すものではありません。掲載日と開催日は異なります。";
    }
    [...new Set(articles.map(a => a.topic))].sort().forEach(topic => {
      const option = element("option", topic); option.value = topic; $("topic").append(option);
    });
    document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => selectFilter(button.dataset.filter)));
    $("empty-events").addEventListener("click", () => { $("topic").value = ""; selectFilter("催し（日付未確認）"); });
    ["topic", "expired", "older"].forEach(id => $(id).addEventListener("change", () => { render(); saveURL(); }));
    $("articles").addEventListener("click", event => {
      const link = event.target.closest("h3 a");
      if (link) history.replaceState({ scroll: window.scrollY, article: link.href }, "", location.href);
    });
    narrowQuery.addEventListener("change", () => render());
    window.addEventListener("popstate", () => { readURL(); render(); restoreReading(); });
    readURL();
    history.replaceState(history.state, "", urlFor()); // 不正な条件はURLからも外す
    render();
    restoreReading();
    // 終了日・鮮度は日本時間の日付で決まるため、日付が変わったときだけ一覧を作り直す。
    setInterval(() => { if (todayJST() !== renderedDay) render(); }, 60_000);
    try {
      const statusResponse = await fetch("status.json", { cache: "no-store" });
      if (statusResponse.ok) {
        const status = await statusResponse.json();
        const active = status.sources?.filter(s => s.status !== "disabled") || [];
        const failed = active.filter(s => ["failed", "blocked"].includes(s.status));
        if (failed.length && !data.sample_mode) {
          const names = failed.map(s => s.name || s.publisher || s.source_id).join("、");
          const message = failed.length === active.length
            ? `すべての情報源（${names}）を今回取得できませんでした。以前の収集結果を表示しています。`
            : `一部の情報源（${names}）を今回取得できませんでした。ほかの情報源は今回の収集で更新しています。取得できなかった情報源の記事は、以前に収集したものがあれば表示しています。`;
          const link = element("a", "収集の実行記録（GitHub Actions）");
          link.href = LOG_URL;
          $("notice").hidden = false;
          $("notice").replaceChildren(document.createTextNode(message + " 詳しくは"), link, document.createTextNode("をご確認ください。"));
        }
      }
    } catch { /* Articles remain usable if status is unavailable. */ }
  } catch {
    $("updated").textContent = "情報を読み込めませんでした。";
    $("empty").hidden = false;
    $("empty").textContent = "通信状況を確認して、ページを再読み込みしてください。";
  }
}
init();
