/** 주간 자동 작성 가이드 모음. 주제는 BACKLOG.md 순서대로, 규칙은 CLAUDE.md. */
import type { Guide } from "./index";
import type { RemainRow } from "@/lib/ev/types";
import { parseRemainNote, passengerRows, sidoSlugOfRow } from "@/lib/ev/remainSummary";
import { SIDO_LIST, getSido, sigunguPath } from "@/data/regions";
import { formatFetchedAt } from "@/lib/ev/format";
import { EV_PORTAL } from "@/lib/ev/portal";
import remainSnapshot from "@/data/snapshot/remain.json";
import { regionLink } from "./timely";
import { CARS, CARS_SNAPSHOT, carName } from "@/data/cars";
import { passengerConversion } from "@/lib/ev/subsidy";
import { getLocalPriceSnapshot } from "@/lib/ev/localPrice";
import { historyFacts, historyFor, valueAt } from "@/lib/ev/remainHistory";
import { LOCAL_REF_NATIONAL, TOP_CAR, TOP_CAR_LABEL, estimateLocal, headlineTotal, summarizeBySido } from "@/lib/ev/summary";

const portal = { title: "무공해차 통합누리집 (충전인프라·공지사항)", url: "https://ev.or.kr" };
const law = { title: "국가법령정보센터 · 환경친화적 자동차의 개발 및 보급 촉진에 관한 법률", url: "https://www.law.go.kr/LSW/lsInfoP.do?lsId=010026" };

/** 연말 계약 글: 신청마감 표시가 없는 공고와 누리집 마감 표시일은 빌드 시 remain.json 에서 계산한다 */
function buildYearEndGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const rows = passengerRows(snap.rows);
  const at = formatFetchedAt(snap.fetchedAt);
  const open = rows
    .map((r) => ({ r, p: parseRemainNote(r.note) }))
    .filter(({ p }) => !p.status?.includes("마감"))
    .sort((a, b) => (a.p.deadline ?? "9999").localeCompare(b.p.deadline ?? "9999"));
  const byMonth = (m: string) => open.filter(({ p }) => p.deadline?.startsWith(m)).length;
  const nov = byMonth("2026.11");
  const dec = byMonth("2026.12");
  const n = (v: number | null) => (v === null ? "-" : `${v.toLocaleString("ko-KR")}대`);
  const table = open
    .map(({ r, p }) => `<tr><td>${regionLink(r)}</td><td>${n(r.announced)}</td><td>${n(r.remaining)}</td><td>${p.deadline ?? p.period ?? "-"}</td></tr>`)
    .join("\n");

  return {
    slug: "year-end-ev-contract-delivery-next-year",
    title: "연말에 전기차 계약하고 출고가 해를 넘기면: 보조금은 어떻게 되나, 계약 전에 확인할 것",
    description:
      "전기차 보조금은 그해 공고와 예산으로 집행됩니다. 11~12월에 계약했는데 출고가 다음 해로 밀릴 때 선정·지급이 어떻게 되는지 확인하는 순서, 누리집에 표시된 지자체별 접수 마감일, 계약서에 남겨 둘 조건을 정리했습니다. 다음 해 금액은 다음 해 지침과 공고가 나와야 알 수 있습니다.",
    category: "신청",
    published: "2026-10-30",
    updated: "2026-10-30",
    keywords: ["전기차 연말 계약 보조금", "전기차 출고 해넘김 보조금", "전기차 보조금 출고기한 연말", "전기차 보조금 접수 마감일"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
    ],
    body: `
<p>11월이 되면 "지금 계약하면 올해 보조금을 받을 수 있나", "출고가 내년으로 밀리면 어떻게 되나"라는 질문이 늘어납니다. 전기차 구매 보조금은 해마다 새로 나오는 지침과 지자체 공고, 그해 예산으로 집행되는 사업입니다. 그래서 계약 시점보다 <strong>선정·출고·등록·지급 신청이 어느 해 공고 안에서 끝나는지</strong>가 중요합니다. 이 글은 연말 계약자가 확인할 순서를 정리했습니다. 해를 넘겼을 때의 구체적인 처리는 지자체마다 다르므로 <strong>거주지 공고와 담당 부서 답변이 기준</strong>입니다.</p>

<h2>1. 보조금은 '그해 공고' 단위로 움직인다</h2>
<p>국비 금액은 그해 지침, 지방비 금액과 물량은 그해 지자체 공고로 정해집니다. 신청자는 공고에 접수해 대상자로 선정되고, 정해진 출고 기한 안에 차를 받아 등록한 뒤 제작사·대리점이 지급 신청을 하는 흐름입니다. 선정 뒤 출고 기한은 통상 2개월(지자체별 상이)이고, 넘기면 선정이 취소될 수 있습니다(<a href="/guide/delivery-deadline-mandatory-period-refund">출고기한·의무운행 정리</a>).</p>
<p>연말에는 이 흐름에 '연도'라는 경계가 하나 더 붙습니다. 공고문에는 접수 기간과 함께 지급 신청 마감 같은 연내 일정이 적혀 있는 경우가 많고, 그 일정 안에 출고·등록을 마치지 못하면 올해 공고로는 지급이 어려워질 수 있습니다. 선정이 유지되는지, 다음 해 공고에 다시 신청해야 하는지는 공고와 담당 부서에 확인해야 합니다.</p>

<h2>2. 누리집 마감 표시: 남은 공고는 ${open.length}건</h2>
<p>${at} 무공해차 통합누리집 수집값 기준, 승용 공고 ${rows.length}건 가운데 '신청마감' 표시가 없는 공고는 ${open.length}건입니다. 이 중 누리집 마감 표시일이 11월인 곳이 ${nov}건, 12월인 곳이 ${dec}건입니다. 표시는 수집 시각의 누리집 값이며 지금 접수할 수 있다는 뜻은 아닙니다. 물량이 소진되면 마감일 전에 닫히고, 출고잔여가 0이어도 접수 대기를 받는 지역이 있습니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>공고</th><th>출고잔여</th><th>누리집 마감 표시</th></tr></thead>
<tbody>
${table}
</tbody>
</table></div>
<p>표의 마감 표시일은 모두 올해 날짜입니다. 연말 계약자에게는 이 날짜가 <strong>출고 예정일보다 앞서는지</strong>가 먼저 볼 점입니다. 최신값은 각 지역 페이지(매시간 갱신)와 <a href="${EV_PORTAL.remain}" target="_blank" rel="noopener noreferrer">누리집 원표</a>에서 확인하세요. 전체 소진 현황은 <a href="/guide/ev-subsidy-h2-2026-remaining-status">하반기 추경·소진 현황</a>에 있습니다.</p>

<h2>3. 출고가 해를 넘길 때 확인할 것</h2>
<div class="table-wrap"><table>
<thead><tr><th>확인 항목</th><th>왜 중요한가</th><th>어디서</th></tr></thead>
<tbody>
<tr><td>출고 예정일</td><td>선정 후 출고 기한과 연내 지급 일정 안에 들어오는지 결정</td><td>대리점(문자로 받아 두기)</td></tr>
<tr><td>지급 신청 마감 등 연내 일정</td><td>올해 공고로 지급받을 수 있는 마지막 시점</td><td>거주지 공고문</td></tr>
<tr><td>해를 넘기면 선정 유지 여부</td><td>다음 해 공고에 다시 신청해야 하는지</td><td>지자체 담당 부서</td></tr>
<tr><td>출고 지연 사유와 연장 가능성</td><td>구매자 책임이 아닌 지연은 연장이 인정되는 경우가 있음</td><td>공고문, 대리점</td></tr>
<tr><td>보조금 미지급 시 계약 처리</td><td>계약금 환불·계약 해제 조건이 없으면 분쟁 소지</td><td>계약서 특약</td></tr>
</tbody>
</table></div>

<h2>4. 다음 해 공고로 넘어가면 금액이 같다고 볼 수 없다</h2>
<p>다음 해 국비 단가, 차종별 국비, 지방비와 물량은 다음 해 지침과 공고가 나와야 확정됩니다. 이 사이트는 아직 나오지 않은 금액을 추정하지 않습니다. 올해 금액을 기준으로 견적을 받았다면 "보조금은 출고 시점 공고 기준"이라는 문구가 견적서나 계약서에 있는지 보고, 금액이 달라질 때의 처리를 대리점에 확인하세요. 올해 차종별 국비는 <a href="/car">차종별 국비</a>, 지역 금액은 <a href="/region">지역별 보조금</a>에서 볼 수 있습니다.</p>
<p>전환지원 국비(국비 500만원 이상 차종 최대 100만원, 그 미만은 국비에 비례)를 받으려는 경우 내연기관차 처분 시점도 공고 기준에 맞춰야 합니다. 해가 바뀌어 다음 해 공고로 신청하면 처분 시점 기준도 그 공고를 따라야 하니, 기존 차를 먼저 팔기 전에 확인하세요(<a href="/guide/conversion-incentive-100">전환지원금 조건</a>).</p>

<h2>5. 계약 전 대리점에 남겨 둘 질문</h2>
<ul>
<li>지금 접수하면 올해 공고로 선정될 가능성이 있는가, 대기 순번은 몇 번째인가</li>
<li>출고 예정일은 언제이며, 지연되면 연장 사유서 제출을 해 주는가</li>
<li>올해 지급 일정을 넘기면 계약은 어떻게 처리되는가(계약금 환불, 다음 해 재신청 지원)</li>
<li>견적의 보조금은 어느 해, 어느 지자체 공고 기준인가</li>
</ul>
<p>더 자세한 질문 목록은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점에 확인할 질문 10가지</a>에 있습니다. 답은 구두가 아니라 문자나 계약서 특약으로 남겨 두는 것이 안전합니다.</p>
`,
    faq: [
      { q: "12월에 계약했는데 출고가 1월이면 올해 보조금을 받을 수 있나요?", a: "보조금은 그해 공고와 예산 일정 안에서 출고·등록·지급 신청이 끝나야 지급되는 구조라, 해를 넘기면 올해 공고로 받기 어려울 수 있습니다. 선정 유지 여부와 다음 해 재신청 필요 여부는 거주지 공고와 지자체 담당 부서에 확인하세요." },
      { q: "다음 해 보조금이 올해보다 많을지 적을지 알 수 있나요?", a: "다음 해 지침과 지자체 공고가 나오기 전에는 알 수 없습니다. 이 사이트는 발표되지 않은 금액을 추정하지 않으며, 공고가 나오면 수집해 반영합니다." },
      { q: "누리집에 마감일이 남아 있으면 지금 신청할 수 있나요?", a: "마감 표시일은 공고문의 접수 기한이고 수집 시각 기준 값입니다. 물량이 소진되면 그 전에 접수가 끝날 수 있으니 누리집 원표와 공고, 대리점을 통해 접수 가능 여부를 확인하세요." },
    ],
  };
}

/** 선정 취소 글: 시·도별 접수·출고 집계는 빌드 시 remain.json 에서 계산한다(원인 해석 없이 표시값만) */
function buildCancellationGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const rows = passengerRows(snap.rows).filter((r) => r.applied !== null && r.released !== null);
  const at = formatFetchedAt(snap.fetchedAt);
  const n = (v: number) => v.toLocaleString("ko-KR");
  const sum = (rs: RemainRow[], k: "announced" | "applied" | "released") => rs.reduce((a, r) => a + (r[k] ?? 0), 0);
  const bySido = SIDO_LIST.map((s) => {
    const mine = rows.filter((r) => sidoSlugOfRow(r) === s.slug);
    return { s, ann: sum(mine, "announced"), ap: sum(mine, "applied"), rel: sum(mine, "released"), count: mine.length };
  }).filter((x) => x.count > 0);
  const totalAp = sum(rows, "applied");
  const totalRel = sum(rows, "released");
  const over = rows.filter((r) => (r.applied ?? 0) > (r.announced ?? 0)).length;
  const table = bySido
    .map((x) => `<tr><td><a href="/region/${x.s.slug}">${x.s.name}</a></td><td>${n(x.ann)}</td><td>${n(x.ap)}</td><td>${n(x.rel)}</td><td>${n(Math.max(0, x.ap - x.rel))}</td></tr>`)
    .join("\n");

  return {
    slug: "ev-subsidy-selection-cancellation-reasons",
    title: "전기차 보조금 선정 취소·반려 유형 정리: 접수·선정·출고·지급 단계별로 무엇이 걸리고 어떻게 대응하나",
    description:
      "전기차 보조금은 접수 반려, 선정 전 부적격, 선정 후 출고 기한 초과, 지급 단계 서류 미비처럼 단계마다 다른 이유로 멈출 수 있습니다. 단계별로 자주 걸리는 지점과 대응, 취소 뒤 다시 신청할 때 확인할 것을 정리하고, 누리집에 표시된 시·도별 접수·출고 집계를 함께 실었습니다. 세부 기준은 지자체 공고가 우선합니다.",
    category: "신청",
    published: "2026-11-06",
    updated: "2026-11-06",
    keywords: ["전기차 보조금 선정 취소", "전기차 보조금 반려", "전기차 보조금 취소 사유", "전기차 보조금 재신청"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
    ],
    body: `
<p>보조금 신청은 접수, 대상자 선정, 출고·등록, 지급 신청의 네 단계를 거칩니다. "취소됐다"는 말도 어느 단계에서 멈췄는지에 따라 뜻과 대응이 다릅니다. 접수 단계의 반려는 서류를 고쳐 다시 내면 되는 경우가 많지만, 선정 뒤 출고 기한을 넘긴 취소는 물량을 처음부터 다시 다퉈야 합니다. 이 글은 단계별로 자주 걸리는 지점을 정리했습니다. 실수 목록은 <a href="/guide/ev-subsidy-common-mistakes">자주 하는 실수 10가지</a>에 따로 있고, 여기서는 <strong>멈춘 뒤 무엇을 확인하고 어떻게 다시 진행하는지</strong>에 초점을 둡니다. 판단 기준은 거주지 공고와 담당 부서 답변입니다.</p>

<h2>1. 단계별로 멈추는 지점</h2>
<div class="table-wrap"><table>
<thead><tr><th>단계</th><th>자주 걸리는 지점</th><th>대응</th></tr></thead>
<tbody>
<tr><td>접수</td><td>서류 발급일 기준 초과, 주소·명의 표기 불일치, 누락 서류</td><td>공고의 발급일 기준으로 다시 발급해 보완 제출</td></tr>
<tr><td>선정 전 검토</td><td>공고가 정한 거주 기간 미충족, 재지원 제한 기간 해당, 우선순위 증빙 부족</td><td>요건 충족 시점 이후 재접수 또는 일반 물량으로 접수</td></tr>
<tr><td>선정 후 출고</td><td>출고 기한(통상 2개월, 지자체별 상이) 초과, 제작사 변경</td><td>기한 전 연장 가능 여부 확인, 안 되면 재접수</td></tr>
<tr><td>지급 신청</td><td>등록 후 제출 기한 내 서류 미제출, 계약·등록 명의 불일치</td><td>대리점과 제출 담당·기한을 미리 정해 두기</td></tr>
</tbody>
</table></div>
<p>각 단계의 서류 목록은 <a href="/guide/ev-subsidy-documents-checklist">신청 서류 체크리스트</a>, 기한은 <a href="/guide/delivery-deadline-mandatory-period-refund">출고기한·의무운행 정리</a>에서 볼 수 있습니다.</p>

<h2>2. 접수·선정 단계: 고칠 수 있는 반려와 요건 문제</h2>
<p>접수 단계에서 돌아오는 경우는 대부분 서류 문제입니다. 주민등록등본 같은 서류는 공고마다 발급일 기준이 있고, 계약서·신청서·등본의 주소나 이름 표기가 다르면 보완을 요청받습니다. 이때는 반려 사유를 정확히 받아 같은 공고에 다시 내면 되지만, 그사이 접수 순번이 뒤로 밀릴 수 있으니 처음부터 공고 기준에 맞춰 준비하는 편이 낫습니다.</p>
<p>선정 전 검토에서 걸리는 것은 요건입니다. 거주 요건은 공고가 정한 기간(대개 30일 이상, 지자체별 상이)을 채워야 하고, 최근 보조금을 받은 이력이 있으면 재지원 제한(보통 2년)에 걸릴 수 있습니다. 우선순위 물량으로 냈는데 증빙이 부족하면 일반 물량으로 넘기는지, 반려하는지는 공고마다 다릅니다. 요건 문제는 서류를 고친다고 풀리지 않으니 접수 전에 확인해야 합니다.</p>

<h2>3. 선정 후 출고 단계: 가장 아픈 취소</h2>
<p>대상자로 선정되면 정해진 기한 안에 출고·등록을 마쳐야 하고, 넘기면 선정이 취소될 수 있습니다. 제작사 생산·운송 지연처럼 구매자 책임이 아닌 사유는 연장을 인정하는 지자체가 있지만, 기한이 지나기 전에 대리점이 사유서를 내야 하는 경우가 많습니다. 선정 뒤 차종을 바꾸면 국비가 달라져 다시 산정되고, 제작사를 바꾸면 취소 뒤 재접수가 필요할 수 있습니다. 연말에는 연내 지급 일정까지 겹치니 <a href="/guide/year-end-ev-contract-delivery-next-year">연말 계약·출고 해넘김</a>도 함께 보세요.</p>

<h2>4. 누리집 집계로 보는 접수와 출고의 차이</h2>
<p>${at} 무공해차 통합누리집 수집값 기준, 승용 공고 ${rows.length}건의 접수는 ${n(totalAp)}대, 출고는 ${n(totalRel)}대입니다. 접수가 공고 대수보다 많은 공고는 ${over}건입니다. 아래 '접수−출고'는 누리집에 접수로 잡혔지만 아직 출고로 집계되지 않은 대수로, 선정 대기·출고 대기·취소가 섞여 있으며 이 표만으로 어느 쪽인지 알 수 없습니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>시·도</th><th>공고</th><th>접수</th><th>출고</th><th>접수−출고</th></tr></thead>
<tbody>
${table}
</tbody>
</table></div>
<p>값은 수집 시각의 누리집 표시값이며 행정기관의 처리 현황과 다를 수 있습니다. 시·군별 값과 최근 흐름은 <a href="/region">지역별 보조금</a>의 각 지역 페이지에서 볼 수 있습니다.</p>

<h2>5. 취소된 뒤 다시 신청할 때</h2>
<ul>
<li>취소 사유와 취소일을 문서나 문자로 받아 둡니다. 재접수 때 같은 문제가 반복되지 않게 하는 근거가 됩니다.</li>
<li>같은 공고의 물량이 남았는지, 신청마감 표시가 붙었는지 먼저 봅니다. 마감됐다면 추경이나 취소분 재공고를 기다려야 합니다.</li>
<li>재접수하면 접수 순번은 새로 매겨지는 것이 일반적입니다. 대기 접수를 받는 지역인지 대리점에 확인하세요.</li>
<li>계약서에 보조금 미선정·취소 때의 계약 처리 조항이 있는지 확인합니다(<a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점 질문 10가지</a>).</li>
</ul>
`,
    faq: [
      { q: "선정이 취소되면 같은 해에 다시 신청할 수 있나요?", a: "물량이 남아 있거나 추경·취소분 재공고가 나오면 다시 접수할 수 있는 것이 일반적입니다. 다만 순번은 새로 매겨지고, 지자체에 따라 재접수 조건이 다를 수 있으니 공고와 담당 부서에 확인하세요." },
      { q: "출고가 늦어지는 게 제 잘못이 아니면 취소되지 않나요?", a: "제작사 생산·운송 지연 같은 사유는 연장을 인정하는 지자체가 있지만, 기한 전에 사유서를 내야 하는 경우가 많고 인정 범위도 공고마다 다릅니다. 출고 예정일이 기한을 넘길 것 같으면 미리 대리점과 지자체에 확인하세요." },
    ],
  };
}

/** 공고문 읽는 법: 공고 차수 분포는 빌드 시 remain.json 에서 계산한다 */
function buildNoticeReadingGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const rows = passengerRows(snap.rows);
  const at = formatFetchedAt(snap.fetchedAt);
  const extras = (r: RemainRow) => ((parseRemainNote(r.note).rounds ?? "").match(/추경/g) ?? []).length;
  const max = rows.reduce((m, r) => Math.max(m, extras(r)), 0);
  const label = (k: number) => (k === 0 ? "본공고만" : `추경 ${k}차까지`);
  const groups = Array.from({ length: max + 1 }, (_, k) => {
    const mine = rows.filter((r) => extras(r) === k);
    return { k, count: mine.length, announced: mine.reduce((a, r) => a + (r.announced ?? 0), 0), closed: mine.filter((r) => parseRemainNote(r.note).status?.includes("마감")).length };
  }).filter((g) => g.count > 0);
  const withExtra = rows.filter((r) => extras(r) > 0).length;
  const table = groups
    .map((g) => `<tr><td>${label(g.k)}</td><td>${g.count}건</td><td>${g.announced.toLocaleString("ko-KR")}대</td><td>${g.closed}건</td></tr>`)
    .join("\n");

  return {
    slug: "how-to-read-ev-subsidy-notice",
    title: "전기차 보조금 공고문 읽는 법: 지원 대상·물량 구분·금액표·접수 방법·기한을 항목별로 확인하는 순서",
    description:
      "지자체 전기차 보조금 공고문은 길고 항목이 많습니다. 신청 자격, 물량 구분과 우선순위, 차종별 금액표, 접수 방법과 선정 방식, 출고·서류 기한, 공고 차수를 어떤 순서로 읽고 무엇을 표시해 두면 되는지 정리했습니다. 누리집에 표시된 공고 차수 분포도 함께 실었습니다.",
    category: "신청",
    published: "2026-11-13",
    updated: "2026-11-13",
    keywords: ["전기차 보조금 공고문", "전기차 보조금 공고 보는 법", "전기차 보조금 물량 구분", "전기차 보조금 추경 공고"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
    ],
    body: `
<p>전기차 보조금의 기준은 결국 거주지 지자체 공고문입니다. 국비 기준은 환경부 지침이 정하지만 지방비 금액, 물량, 거주 요건, 접수 기간, 선정 방식은 공고문마다 다릅니다. 공고문은 보통 여러 쪽의 본문과 별표로 되어 있어 처음 보면 어디부터 읽어야 할지 막막합니다. 이 글은 계약 전에 공고문에서 확인할 항목을 <strong>읽는 순서대로</strong> 정리했습니다. 항목 이름과 배치는 지자체마다 다르니 같은 내용을 찾는 기준으로 쓰세요.</p>

<h2>1. 먼저 찾을 곳: 최신 공고인지 확인</h2>
<p>공고문은 무공해차 통합누리집의 지자체별 공고 목록이나 시·군·구 홈페이지 고시·공고 게시판에 올라옵니다. 같은 해에도 본공고 뒤에 추경 공고가 여러 번 나오고, 추경 공고가 앞선 공고의 물량·기간을 바꾸는 경우가 있습니다. 공고 번호와 게시일을 보고 <strong>가장 최근 공고</strong>를 기준으로 읽으세요. 앞선 공고의 금액이나 서류 기준이 그대로인지도 최신 공고 본문에서 확인해야 합니다.</p>

<h2>2. 항목별로 볼 것</h2>
<div class="table-wrap"><table>
<thead><tr><th>공고문 항목</th><th>확인할 것</th><th>자세한 글</th></tr></thead>
<tbody>
<tr><td>신청 자격</td><td>거주 기간(공고가 정한 기간, 대개 30일 이상, 지자체별 상이), 개인·법인 구분, 재지원 제한</td><td><a href="/guide/ev-subsidy-common-mistakes">자주 하는 실수</a></td></tr>
<tr><td>물량 구분</td><td>우선순위·일반·법인·기관 등 칸별 대수, 우선순위 자격과 증빙</td><td><a href="/guide/priority-vs-general-vs-corporate">물량 구분</a></td></tr>
<tr><td>지원 금액</td><td>차종별 국비·지방비 표, 추가 지원(전환지원 등) 조건</td><td><a href="/car">차종별 국비</a></td></tr>
<tr><td>접수 방법·선정 방식</td><td>대리점 접수 여부, 접수순·출고순 등 선정 기준, 대기 접수 여부</td><td><a href="/guide/how-to-apply-ev-subsidy-2026">신청 방법 7단계</a></td></tr>
<tr><td>기한</td><td>접수 기간, 선정 후 출고 기한, 지급 신청 서류 제출 기한</td><td><a href="/guide/delivery-deadline-mandatory-period-refund">출고기한·의무운행</a></td></tr>
<tr><td>제출 서류</td><td>서류 목록과 발급일 기준, 명의·주소 표기</td><td><a href="/guide/ev-subsidy-documents-checklist">서류 체크리스트</a></td></tr>
</tbody>
</table></div>
<p>이 가운데 가장 놓치기 쉬운 항목이 선정 방식입니다. 접수 순서로 선정하는 곳과 실제 출고·등록 순서로 확정하는 곳은 계약 전략이 다릅니다. 접수순이면 접수를 서두르는 것이 중요하고, 출고순이면 접수를 해 두어도 출고가 늦으면 물량이 먼저 소진될 수 있습니다. 공고문에 "선정 기준", "지원 순위", "배정 방법" 같은 이름으로 적혀 있으니 이 문단을 먼저 찾아 표시해 두세요. 물량 칸 사이에 남는 대수를 다른 칸으로 옮기는지, 대기 접수를 받는지도 같은 곳에 적혀 있는 경우가 많습니다.</p>

<h2>3. 금액표를 읽을 때 주의할 점</h2>
<p>공고문의 금액표는 차종(모델·트림)별로 국비와 지방비를 나란히 적는 경우가 많습니다. 같은 모델이라도 트림이나 휠 크기에 따라 국비가 달라질 수 있으니, 계약할 트림과 <strong>같은 행</strong>을 찾아야 합니다. 이 사이트의 지역 페이지에 있는 차종별 지방비는 지역 최대 지방비에 국비 비율을 곱한 비례 추정입니다. 서울은 수집값과 일치했지만 다른 지역은 공고문 표로 다시 확인해야 합니다. 전환지원 국비는 국비 500만원 이상 차종에서 최대 100만원, 그 미만은 국비에 비례하며, 지자체가 별도 추가 지원을 두는지는 공고마다 다릅니다.</p>

<h2>4. 공고 차수: 누리집 표시로 본 분포</h2>
<p>${at} 무공해차 통합누리집 수집값 기준, 승용 공고 ${rows.length}건 가운데 추경 공고가 한 번 이상 붙은 곳은 ${withExtra}건입니다. 공고 차수는 그 지역이 올해 물량을 몇 번 다시 열었는지 보여 주는 표시입니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>공고 차수</th><th>공고 수</th><th>공고 대수 합계</th><th>신청마감 표시</th></tr></thead>
<tbody>
${table}
</tbody>
</table></div>
<p>값은 수집 시각의 누리집 표시값이며 행정기관의 처리 현황과 다를 수 있습니다. 추경이 나온 이유나 다음 추경 여부는 이 표로 알 수 없으니, 지역 페이지의 공고 흐름과 최신 공고문을 함께 보세요. 전체 소진 현황은 <a href="/guide/ev-subsidy-h2-2026-remaining-status">하반기 추경·소진 현황</a>에 있습니다.</p>

<h2>5. 읽고 나서 남겨 둘 메모</h2>
<ul>
<li>공고 번호·게시일, 접수 기간, 내가 넣을 물량 칸</li>
<li>계약할 트림 행의 국비·지방비, 추가 지원 조건</li>
<li>선정 방식과 대기 접수 여부, 출고 기한과 서류 제출 기한</li>
<li>헷갈리는 조항과 담당 부서 연락처(공고문 하단 문의처)</li>
</ul>
<p>이 메모를 들고 대리점과 상담하면 질문이 짧아집니다. 대리점에 확인할 질문은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">계약 전 질문 10가지</a>에 정리돼 있습니다.</p>
`,
    faq: [
      { q: "공고문과 대리점 설명이 다르면 어느 쪽을 따르나요?", a: "지자체 공고문이 기준입니다. 설명이 다르면 공고문의 해당 조항을 근거로 다시 확인하고, 필요하면 공고문 하단의 담당 부서에 문의하세요." },
      { q: "추경 공고가 나오면 금액도 바뀌나요?", a: "추경 공고는 주로 물량을 다시 여는 공고이지만, 금액이나 조건을 함께 바꾸는 경우도 있을 수 있습니다. 최신 공고문의 금액표와 조건을 다시 확인하세요." },
    ],
  };
}

/** 리스·장기렌트 글: 시·도별 지방비 범위와 대표 차종 합산 예상은 빌드 시 local-price.json 에서 계산한다(비례 추정 문구 포함) */
function buildLeaseGuide(): Guide {
  const lp = getLocalPriceSnapshot();
  const sums = summarizeBySido(lp.rows).filter((s) => s.min !== null && s.max !== null);
  const won = (v: number | null) => (v === null ? "공고 확인" : `${v.toLocaleString("ko-KR")}만원`);
  const range = (a: number | null, b: number | null) => (a === b ? won(a) : `${won(a)} ~ ${won(b)}`);
  const table = sums
    .map(
      (s) =>
        `<tr><td><a href="/region/${s.slug}">${s.name}</a></td><td>${s.uniform ? "시·도 단일" : `시·군·구별 ${s.known}곳`}</td><td>${range(s.min, s.max)}</td><td>${range(headlineTotal(s.min), headlineTotal(s.max))}</td></tr>`,
    )
    .join("\n");

  return {
    slug: "lease-long-term-rent-ev-subsidy-quote-check",
    title: "리스·장기렌트 전기차 보조금: 견적서에서 국비·지방비가 반영됐는지 확인하는 법",
    description:
      "리스·장기렌트 전기차는 소유자인 리스사·렌트사가 보조금을 신청하고, 받은 보조금은 취득가에서 빠져 월 납입금에 반영되는 구조가 일반적입니다. 개인 구매와 다른 점, 견적서에서 확인할 줄, 시·도별 지방비 범위와 대표 차종 합산 예상, 보조금이 안 나올 때의 계약 조건을 정리했습니다.",
    category: "혜택",
    published: "2026-11-17",
    updated: "2026-11-17",
    keywords: ["전기차 리스 보조금", "전기차 장기렌트 보조금", "리스 견적서 보조금 확인", "전기차 리스 지방비"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 공고·차종별 보조금", url: EV_PORTAL.remain },
    ],
    body: `
<p>리스나 장기렌트로 전기차를 타면 차의 소유자는 이용자가 아니라 리스사·렌트사입니다. 그래서 보조금도 소유자가 신청하고, 받은 보조금은 차량 취득가에서 빠져 <strong>월 납입금을 낮추는 방식으로 반영</strong>되는 것이 일반적입니다. 이용자는 보조금을 직접 받지 않으므로, 할 일은 견적서에 보조금이 제대로 들어갔는지 확인하는 것입니다. 이 글은 확인 순서를 정리했습니다. 신청 자격·기준 지역·물량 구분은 <strong>지자체 공고와 리스사 계약서가 기준</strong>입니다.</p>

<h2>1. 개인 구매와 무엇이 다른가</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>항목</th><th>개인 구매(현금·할부)</th><th>리스·장기렌트</th></tr></thead>
<tbody>
<tr><td>차량 소유자</td><td>구매자 본인</td><td>리스사·렌트사</td></tr>
<tr><td>보조금 신청</td><td>대리점이 구매자 명의로 신청</td><td>소유자인 리스사·렌트사가 신청</td></tr>
<tr><td>지방비 기준 지역</td><td>구매자 주소지</td><td>이용자 주소지 또는 소유자 사업장 (공고 확인)</td></tr>
<tr><td>물량 구분</td><td>개인(일반·우선순위) 물량</td><td>공고에 따라 개인·법인·기타 물량 (공고 확인)</td></tr>
<tr><td>보조금이 가는 곳</td><td>차값에서 차감</td><td>취득가에서 차감 → 월 납입금에 반영</td></tr>
<tr><td>의무운행 8년</td><td>구매자</td><td>차량 소유자 기준 (반납·인수 때 처리는 계약서 확인)</td></tr>
</tbody>
</table></div>
<p>기준 지역과 물량 구분은 지자체마다 다르게 정하는 항목이라 같은 차를 같은 리스사로 계약해도 지역에 따라 결과가 달라질 수 있습니다. 법인·개인사업자 명의 리스라면 <a href="/guide/business-ev-subsidy-guide">법인·개인사업자 전기차 보조금</a>의 사업장 기준과 대수 상한도 함께 보세요.</p>

<h2>2. 견적서에서 확인할 다섯 줄</h2>
<ol>
<li><strong>차량 가격</strong>: 개별소비세 등 세제 혜택이 반영된 가격인지(<a href="/guide/ev-acquisition-tax-excise-reduction-process">세금 감면 적용 흐름</a>)</li>
<li><strong>보조금 차감 항목</strong>: 국비와 지방비가 따로 적혀 있는지, '보조금' 한 줄로 묶여 있는지. 묶여 있으면 내역을 요청</li>
<li><strong>취득원가</strong>: 차량 가격에서 보조금이 빠진 뒤 등록비·부대비용이 더해진 금액이 얼마인지</li>
<li><strong>보증금·선납금·잔존가치</strong>: 월 납입금은 이 세 값에 따라 크게 달라지므로 같은 조건으로 비교</li>
<li><strong>월 납입금 산정 기준</strong>: 보조금이 반영된 금액인지, 보조금 확정 전 임시 금액인지</li>
</ol>
<p>두 곳 이상의 견적을 비교할 때는 보증금·선납금·기간·주행거리 약정을 맞춘 뒤 월 납입금을 봐야 보조금 반영 차이가 보입니다.</p>

<h2>3. 지역별 보조금 참고표</h2>
<p>견적서의 보조금이 아래 범위와 크게 다르면 어느 지역·어느 차종 기준인지 물어볼 근거가 됩니다. 지방비는 ${lp.updatedAt} 기준 누리집 수집값의 시·군·구별 '지방비 최대'이고, 오른쪽 열은 ${TOP_CAR_LABEL} 기준 국비 + 비례 추정 지방비입니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>시·도</th><th>공고 형태</th><th>지방비 최대</th><th>합산 예상(대표 차종)</th></tr></thead>
<tbody>
${table}
</tbody>
</table></div>
<p>차종별 지방비는 지방비 최대 × 차종 국비 ÷ ${LOCAL_REF_NATIONAL}의 비례 추정입니다. 서울은 수집값과 일치하고, 다른 지역은 공고의 공식 표로 다시 확인하세요. 기준 지역이 리스사 사업장으로 정해지는 공고라면 이용자 주소가 아니라 그 지역 값을 봐야 합니다. 차종별 국비는 <a href="/car">차종별 국비</a>에 있습니다.</p>

<h2>4. 보조금이 안 나오거나 줄어들 때</h2>
<p>리스 계약을 먼저 하고 보조금이 나중에 확정되는 경우가 많아, 확정 전에 물량이 소진되거나 출고가 늦어져 선정이 취소될 수 있습니다(<a href="/guide/ev-subsidy-selection-cancellation-reasons">선정 취소 사유</a>). 리스사가 법인 물량 상한에 걸리는 경우도 공고에 따라 생길 수 있습니다. 이때 월 납입금을 다시 계산하는지, 계약을 위약금 없이 해제할 수 있는지는 계약서 조항으로 정해집니다. 서명 전에 해당 조항이 있는지 확인하세요.</p>

<h2>5. 계약 전에 리스사·렌트사에 물어볼 것</h2>
<ul>
<li>보조금은 어느 지자체 공고, 어느 물량으로 신청하는가</li>
<li>견적의 보조금 금액은 확정값인가, 공고 기준 예상값인가</li>
<li>보조금이 지급되지 않으면 월 납입금과 계약은 어떻게 되는가</li>
<li>만기 인수·반납·중도 해지 때 의무운행 관련 비용을 누가 부담하는가</li>
<li>전환지원 국비 대상이 되는지(내연기관차 처분 요건은 <a href="/guide/conversion-incentive-100">전환지원금 조건</a>)</li>
</ul>
<p>답은 문자나 견적서·계약서 특약으로 남겨 두세요. 리스·렌트 기본 구조는 <a href="/guide/used-ev-and-corporate-subsidy">중고·법인·리스 보조금</a>, 계약 전 질문 목록은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점에 확인할 질문 10가지</a>에 있습니다.</p>
`,
    faq: [
      { q: "리스로 타면 보조금을 제가 직접 받나요?", a: "아닙니다. 소유자인 리스사·렌트사가 신청하고 받은 보조금은 취득가에서 빠져 월 납입금에 반영되는 것이 일반적입니다. 견적서에서 국비·지방비 차감 내역을 확인하세요." },
      { q: "리스 보조금의 지방비는 제 주소 기준인가요?", a: "공고마다 다릅니다. 이용자 주소지를 기준으로 하는 공고도 있고 소유자 사업장을 기준으로 하는 공고도 있으니, 리스사에 어느 지자체 공고로 신청하는지 확인하세요." },
      { q: "견적서의 보조금이 지역 페이지 금액과 다르면요?", a: "기준 지역, 차종 트림, 물량 구분, 공고 시점이 다를 수 있습니다. 이 사이트의 차종별 지방비는 서울 외 지역이 비례 추정이므로, 차이가 크면 리스사에 기준 공고를 묻고 공고의 공식 표로 확인하세요." },
    ],
  };
}

/** 공고 방식 글: 시·도별 공고 방식(단일·시·군 동일 금액·시·군별 금액)과 공고 현황은 빌드 시 local-price·remain 스냅샷에서 계산한다 */
function buildNoticePatternGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const rows = passengerRows(snap.rows);
  const at = formatFetchedAt(snap.fetchedAt);
  const local = getLocalPriceSnapshot();
  const summaries = summarizeBySido(local.rows).filter((x) => x.known > 0);
  const kind = (x: (typeof summaries)[number]) => (x.uniform ? "단일 공고" : x.equal ? "시·군별 공고, 금액 같음" : "시·군별 공고, 금액 다름");
  const named = (k: string) => summaries.filter((x) => kind(x) === k).map((x) => x.short);
  const single = named("단일 공고");
  const equal = named("시·군별 공고, 금액 같음");
  const differ = named("시·군별 공고, 금액 다름");
  const n = (v: number) => v.toLocaleString("ko-KR");
  const table = summaries
    .map((x) => {
      const mine = rows.filter((r) => sidoSlugOfRow(r) === x.slug);
      const closed = mine.filter((r) => parseRemainNote(r.note).status?.includes("마감")).length;
      const remaining = mine.reduce((a, r) => a + (r.remaining ?? 0), 0);
      const range = x.min === x.max ? `${n(x.max ?? 0)}만원` : `${n(x.min ?? 0)}~${n(x.max ?? 0)}만원`;
      return `<tr><td><a href="/region/${x.slug}">${x.short}</a></td><td>${kind(x)}</td><td>${mine.length}건</td><td>${range}</td><td>${closed}건</td><td>${n(remaining)}대</td></tr>`;
    })
    .join("\n");

  return {
    slug: "ev-subsidy-notice-patterns-by-sido",
    title: "시·도별 전기차 보조금 공고 방식: 단일 공고와 시·군별 공고는 무엇이 다르고, 신청 전에 무엇을 봐야 하나",
    description:
      "특별·광역시처럼 시·도 전체가 공고 하나로 움직이는 곳과, 도 지역처럼 시·군마다 공고를 따로 내는 곳은 금액·물량·마감이 다르게 움직입니다. 17개 시·도의 공고 방식, 지방비 최대 범위, 신청마감 표시와 출고잔여를 누리집 수집값으로 정리하고 신청 전에 확인할 점을 안내합니다.",
    category: "지역",
    published: "2026-11-20",
    updated: "2026-11-20",
    keywords: ["전기차 보조금 시도별 공고", "전기차 보조금 단일 공고", "전기차 보조금 시군별 공고", "전기차 보조금 지역 차이"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>전기차 지방비는 거주지 공고를 따릅니다. 그런데 '거주지 공고'가 어디인지는 시·도마다 다릅니다. ${single.join("·")}는 시·도 전체가 공고 하나로 운영돼 어느 구·군에 살든 같은 금액과 같은 물량을 나눠 씁니다. 도 지역은 시·군마다 공고를 따로 내므로 금액과 물량, 마감 시점이 시·군 단위로 갈립니다. 이 차이를 알면 어느 페이지의 숫자를 봐야 하는지, 옆 지역 소식이 나와 관계있는지를 바로 판단할 수 있습니다.</p>

<h2>1. 세 가지 공고 방식</h2>
<ul>
<li><strong>단일 공고</strong>(${single.join("·")}) — 시·도 공고 1건에 금액 하나, 물량 하나입니다. 소진되면 그 시·도 전체가 함께 멈추고, 추경도 시·도 단위로 열립니다.</li>
<li><strong>시·군별 공고, 금액 같음</strong>(${equal.join("·") || "해당 없음"}) — 공고는 시·군마다 따로지만 지방비 최대액이 같습니다. 금액은 같아도 물량과 잔여, 마감은 시·군마다 다릅니다.</li>
<li><strong>시·군별 공고, 금액 다름</strong>(${differ.join("·") || "해당 없음"}) — 금액도 물량도 시·군마다 다릅니다. 같은 도 안에서도 지방비 차이가 큽니다.</li>
</ul>
<p>단일 공고 지역의 구·군 페이지는 시·도 페이지와 숫자가 같아 이 사이트에서 검색 노출을 하지 않고, 도 지역은 시·군 페이지마다 그 지역의 공고 흐름을 따로 보여 줍니다.</p>

<h2>2. 17개 시·도 공고 방식과 현황</h2>
<p>${at} 무공해차 통합누리집 수집값 기준입니다. 지방비 최대는 시·도 안 시·군별 최대액의 범위이며, 국비가 가장 높은 차종 행의 값이라 실제 차종별 지방비는 이보다 적습니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>시·도</th><th>공고 방식</th><th>승용 공고</th><th>지방비 최대</th><th>신청마감 표시</th><th>출고잔여 합계</th></tr></thead>
<tbody>
${table}
</tbody>
</table></div>
<p>값은 수집 시각의 누리집 표시값이며 지금 접수할 수 있다는 뜻이 아닙니다. 출고잔여는 공고 대수에서 출고 대수를 뺀 값이라 신청마감 뒤에도 남아 보일 수 있습니다(<a href="/guide/how-to-check-remaining-quota">잔여대수 읽는 법</a>).</p>

<h2>3. 단일 공고 지역에서 볼 것</h2>
<p>구·군을 옮겨도 금액과 물량이 같으므로 시·도 페이지 하나만 보면 됩니다. 대신 물량을 시·도 전체가 함께 쓰기 때문에 접수 속도가 빠르고, 마감되면 다른 구로 옮겨도 소용이 없습니다. 추경이 나오는지는 시·도 공고와 누리집 표의 공고 차수 변화로 확인하세요(<a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>).</p>

<h2>4. 시·군별 공고 지역에서 볼 것</h2>
<p>내 시·군 페이지의 금액·잔여·마감 표시가 기준입니다. 옆 시·군이 추경을 열었거나 잔여가 많아도 주소지가 아니면 신청할 수 없습니다. 보조금 때문에 주소를 옮기려 해도 공고가 정한 거주 기간(대개 30일 이상, 지자체별 상이)을 채워야 하고, 그사이 물량이 끝날 수 있습니다(<a href="/guide/ev-subsidy-common-mistakes">자주 하는 실수</a>). 금액이 다른 도에서는 도 페이지의 시·군 비교표로 내 시·군의 위치를 보고, 차종별 지방비는 비례 추정이라 계약 전 공고 표로 다시 확인하세요.</p>

<h2>5. 이 사이트에서 확인하는 순서</h2>
<ol>
<li><a href="/region">지역별 보조금</a>에서 내 시·도의 공고 방식을 확인합니다.</li>
<li>단일 공고면 시·도 페이지, 시·군별 공고면 내 시·군 페이지의 접수·출고·잔여와 마감 표시를 봅니다.</li>
<li>계약할 차종의 국비를 <a href="/car">차종별 국비</a>에서 확인하고, 지방비는 공고 금액표의 같은 행으로 대조합니다.</li>
</ol>
`,
    faq: [
      { q: "같은 도 안의 다른 시·군 공고로 신청할 수 있나요?", a: "지방비는 주소지 기준이라 다른 시·군 공고로는 신청할 수 없습니다. 주소를 옮기는 경우에도 공고가 정한 거주 기간을 채워야 합니다." },
      { q: "서울은 구마다 보조금이 다른가요?", a: "누리집 수집값 기준으로 서울은 시 전체 공고 하나로 운영돼 구와 관계없이 금액과 물량이 같습니다. 추가 지원 조건은 서울시 공고문으로 확인하세요." },
      { q: "금액이 같은 도에서는 아무 시·군이나 같은 조건인가요?", a: "지방비 최대액은 같아도 공고는 시·군별이라 물량, 잔여, 접수 기간과 마감은 다릅니다. 내 시·군 페이지와 공고문으로 확인하세요." },
    ],
  };
}

/**
 * 소진 지역 유형 글: 유형별 잔여 0 비율과 관측 기간 중 먼저 0이 된 곳은 빌드 시 remain.json·remain-history.json·local-price.json 에서 계산한다.
 * 비교 문장의 방향(높다/낮다)도 계산값으로 정한다. 원인 설명은 '추정'으로만 표기한다.
 */
function buildSoldOutTypesGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const at = formatFetchedAt(snap.fetchedAt);
  const lp = getLocalPriceSnapshot();
  const sums = summarizeBySido(lp.rows);
  const localOf = (r: RemainRow): number | null => {
    const slug = sidoSlugOfRow(r);
    const s = sums.find((x) => x.slug === slug);
    if (!s) return null;
    if (s.uniform) return s.max;
    return lp.rows.find((x) => x.sido === slug && x.sigungu === r.region)?.amount ?? null;
  };
  const items = passengerRows(snap.rows).map((r) => {
    const pts = historyFor(r);
    const f = historyFacts(pts);
    let seenZero = false;
    let reopened = false;
    for (const p of pts) {
      if (p.remaining !== null && p.remaining <= 0) seenZero = true;
      else if (seenZero && (p.remaining ?? 0) > 0) reopened = true;
    }
    const slug = sidoSlugOfRow(r);
    return {
      r,
      local: localOf(r),
      uniform: sums.find((x) => x.slug === slug)?.uniform ?? false,
      zeroNow: r.remaining !== null && r.remaining <= 0,
      zeroAtStart: f !== null && f.first.remaining !== null && f.first.remaining <= 0,
      soldOutOn: f && f.soldOutOn && f.soldOutOn > f.first.date ? f.soldOutOn : null,
      start: f?.first.date ?? null,
      reopened,
    };
  });
  type Item = (typeof items)[number];
  const total = items.length;
  const zeroNow = items.filter((x) => x.zeroNow).length;
  const zeroAtStart = items.filter((x) => x.zeroAtStart).length;
  const during = items.filter((x) => x.soldOutOn).sort((a, b) => a.soldOutOn!.localeCompare(b.soldOutOn!));
  const reopened = items.filter((x) => x.reopened).length;
  const closedOf = (x: Item) => parseRemainNote(x.r.note).status?.includes("마감") ?? false;
  const zeroOpen = items.filter((x) => x.zeroNow && !closedOf(x)).length;
  const leftClosed = items.filter((x) => !x.zeroNow && closedOf(x)).length;
  const start = items.map((x) => x.start).filter((d): d is string => !!d).sort()[0] ?? "";
  const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  const won = (v: number | null) => (v === null ? "공고 확인" : `${v.toLocaleString("ko-KR")}만원`);
  const n = (v: number | null) => (v === null ? "-" : `${v.toLocaleString("ko-KR")}대`);

  const groups: { label: string; f: (x: Item) => boolean }[] = [
    { label: "공고 형태 · 시·도 단일 공고", f: (x) => x.uniform },
    { label: "공고 형태 · 시·군별 공고", f: (x) => !x.uniform },
    { label: "공고 물량 · 300대 미만", f: (x) => x.r.announced !== null && x.r.announced < 300 },
    { label: "공고 물량 · 300~999대", f: (x) => x.r.announced !== null && x.r.announced >= 300 && x.r.announced < 1000 },
    { label: "공고 물량 · 1,000대 이상", f: (x) => x.r.announced !== null && x.r.announced >= 1000 },
    { label: "지방비 최대 · 400만원 미만", f: (x) => x.local !== null && x.local < 400 },
    { label: "지방비 최대 · 400~599만원", f: (x) => x.local !== null && x.local >= 400 && x.local < 600 },
    { label: "지방비 최대 · 600만원 이상", f: (x) => x.local !== null && x.local >= 600 },
  ];
  const stat = (f: (x: Item) => boolean) => {
    const g = items.filter(f);
    const z = g.filter((x) => x.zeroNow).length;
    return { count: g.length, z, p: pct(z, g.length), s: g.filter((x) => x.zeroAtStart).length };
  };
  const groupTable = groups
    .map((g) => ({ ...g, ...stat(g.f) }))
    .filter((g) => g.count > 0)
    .map((g) => `<tr><td>${g.label}</td><td>${g.count}곳</td><td>${g.z}곳 (${g.p}%)</td><td>${g.s}곳</td></tr>`)
    .join("\n");
  const hi = stat((x) => x.local !== null && x.local >= 600);
  const lo = stat((x) => x.local !== null && x.local < 400);
  const hiSmall = stat((x) => x.local !== null && x.local >= 600 && x.r.announced !== null && x.r.announced < 300);
  const loSmall = stat((x) => x.local !== null && x.local < 400 && x.r.announced !== null && x.r.announced < 300);
  const cmp = (a: number, b: number) => (a > b ? "높습니다" : a < b ? "낮습니다" : "같습니다");
  const earlyTable = during
    .slice(0, 10)
    .map((x) => `<tr><td>${x.r.sido} ${regionLink(x.r)}</td><td>${md(x.soldOutOn!)}</td><td>${n(x.r.announced)}</td><td>${won(x.local)}</td><td>${x.zeroNow ? "0" : n(x.r.remaining)}</td></tr>`)
    .join("\n");

  return {
    slug: "ev-subsidy-sold-out-region-types",
    title: `전기차 보조금 잔여 물량, 어떤 지역이 먼저 0이 됐나: 승용 공고 ${total}곳 유형별 집계`,
    description: `무공해차 통합누리집 수집값으로 승용 공고 ${total}곳의 출고잔여를 공고 형태·공고 물량·지방비 수준별로 나눠, 잔여 0 표시 비율과 관측 기간(${md(start)}부터)에 먼저 0이 된 곳을 정리했습니다. 수치는 관측값이며 원인은 확인되지 않아 추정으로만 적었습니다.`,
    category: "지역",
    published: "2026-11-24",
    updated: "2026-11-24",
    keywords: ["전기차 보조금 소진 지역", "전기차 보조금 잔여 0", "전기차 보조금 빨리 마감", "전기차 보조금 지역별 소진"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>"보조금이 빨리 끝나는 지역이 따로 있나"는 계약 시점을 고르는 분들이 자주 묻는 질문입니다. 이 글은 이 사이트가 ${md(start)}부터 누리집에서 수집해 온 승용 공고 ${total}곳의 값으로, 어떤 유형의 지역에서 출고잔여가 0으로 표시된 곳이 많은지 집계했습니다. <strong>수치는 모두 관측값이고, 왜 그런지는 수집값으로 확인할 수 없어 추정으로만 적었습니다.</strong></p>

<h2>1. 이 글이 보는 것과 보지 않는 것</h2>
<p>'출고잔여'는 누리집 표의 공고 대수에서 출고 대수를 뺀 값이고, 0은 공고 물량만큼 출고가 표시됐다는 뜻입니다. 접수 마감과 같은 말은 아닙니다. 잔여가 0이어도 대기 접수를 받는 공고가 있고, 추경으로 물량이 늘면 다시 잔여가 생깁니다. 날짜는 이 사이트가 값을 수집한 날이라 지자체의 실제 처리일과 다를 수 있습니다. 관측은 ${md(start)}에 시작해 그 전의 소진 시점은 알 수 없습니다.</p>

<h2>2. 지금 잔여 0 표시: ${total}곳 중 ${zeroNow}곳</h2>
<p>${at} 수집값 기준 승용 공고 ${total}곳 가운데 ${zeroNow}곳(${pct(zeroNow, total)}%)이 출고잔여 0입니다. 관측을 시작한 날 이미 0이던 곳이 ${zeroAtStart}곳, 관측 기간 중 처음 0이 된 곳이 ${during.length}곳입니다. 0이 됐다가 공고 물량이 바뀌어 다시 잔여가 생긴 곳도 ${reopened}곳 있습니다. 잔여 0과 '신청마감' 표시는 따로 움직입니다. 같은 수집값에서 잔여가 0인데 신청마감 표시가 없는 공고가 ${zeroOpen}곳, 잔여가 남아 있는데 신청마감 표시가 붙은 공고가 ${leftClosed}곳입니다. 그래서 잔여 숫자 하나만 보고 접수 가능 여부를 판단하면 안 되고, 공고문과 누리집의 접수 상태를 함께 봐야 합니다. 소진 현황 전체는 <a href="/guide/ev-subsidy-h2-2026-remaining-status">하반기 추경·소진 현황</a>에 있습니다.</p>

<h2>3. 유형별로 나눠 보면</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>유형</th><th>공고 수</th><th>지금 잔여 0</th><th>관측 시작 때 이미 0</th></tr></thead>
<tbody>
${groupTable}
</tbody>
</table></div>
<p>지방비 최대가 600만원 이상인 곳은 ${hi.count}곳 중 ${hi.z}곳(${hi.p}%)이 잔여 0으로, 400만원 미만(${lo.count}곳 중 ${lo.z}곳, ${lo.p}%)보다 비율이 ${cmp(hi.p, lo.p)}. 공고 물량이 300대 미만인 곳만 놓고 봐도 600만원 이상은 ${hiSmall.count}곳 중 ${hiSmall.z}곳(${hiSmall.p}%), 400만원 미만은 ${loSmall.count}곳 중 ${loSmall.z}곳(${loSmall.p}%)입니다. 공고 형태와 공고 물량별 차이는 표에서 직접 비교해 보세요.</p>
<p>이 차이가 왜 생겼는지는 확인되지 않았습니다. 지방비가 높으면 같은 차를 더 적은 부담으로 살 수 있어 신청이 몰렸을 수 있다는 설명은 <strong>추정</strong>일 뿐입니다. 인구, 접수 방식, 추경 시점과 규모가 지역마다 달라 이 표만으로 원인을 말할 수 없습니다.</p>

<h2>4. 관측 기간에 먼저 0이 된 곳</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>처음 0 표시</th><th>공고(현재)</th><th>지방비 최대</th><th>지금 잔여</th></tr></thead>
<tbody>
${earlyTable}
</tbody>
</table></div>
<p>관측 초반 날짜는 그 전에 이미 거의 소진된 상태였을 수 있습니다. 공고 물량은 추경 등으로 바뀌었을 수 있는 현재 값입니다. 각 지역 페이지의 '물량 흐름'에서 공고 변경일과 주간 출고 추이를 볼 수 있습니다.</p>

<h2>5. 내 지역에 적용하는 법</h2>
<ul>
<li>지역 페이지에서 지금 잔여와 최근 28일 출고 증가를 함께 보세요. 잔여가 적고 출고가 빠르면 대기 접수 여부를 먼저 확인합니다.</li>
<li>잔여가 0이면 공고문에서 대기 접수, 추가 공고 계획, 취소분 재배정 문구를 찾아보세요(<a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>).</li>
<li>이 사이트의 값은 수집 시각 기준이라 누리집 원표와 차이가 있을 수 있습니다. 최신값은 <a href="${EV_PORTAL.remain}" target="_blank" rel="noopener noreferrer">누리집 원표</a>와 <a href="/guide/how-to-check-remaining-quota">잔여 물량 확인법</a>으로 확인하세요.</li>
</ul>
`,
    faq: [
      { q: "출고잔여가 0이면 신청할 수 없나요?", a: "꼭 그렇지는 않습니다. 대기 접수를 받거나 추경·취소분으로 다시 물량이 생기는 공고가 있습니다. 공고문과 누리집 원표, 대리점을 통해 접수 가능 여부를 확인하세요." },
      { q: "지방비가 높은 지역은 보조금이 빨리 끝나나요?", a: "이 사이트 수집값에서는 지방비가 높은 곳에서 잔여 0 비율이 다르게 나타났지만, 원인은 확인되지 않았습니다. 인구·접수 방식·추경 시점 등이 함께 섞여 있으니 거주지 공고의 현재 값을 직접 보세요." },
      { q: "날짜는 지자체가 마감한 날인가요?", a: "아닙니다. 이 사이트가 누리집 값을 수집한 날 기준이라 실제 처리일과 다를 수 있고, 관측 시작 전의 소진 시점은 알 수 없습니다." },
    ],
  };
}

/** 트림별 국비 글: 같은 모델 계열의 트림별 국비는 빌드 시 cars.json(서울 그리드 수집값)에서 계산한다 */
function buildTrimNationalGuide(): Guide {
  const rows = CARS_SNAPSHOT.rows.filter((r) => r.national !== null && !/단종/.test(r.model));
  const drive = (m: string) => m.match(/\b(2WD|AWD|4WD)\b/)?.[1] ?? "";
  const wheel = (m: string) => Number(m.match(/(\d+)인치/)?.[1] ?? 0);
  const battery = (m: string) => m.match(/롱레인지|스탠다드/)?.[0] ?? "";
  const family = (m: string) => m.replace(/\b(2WD|AWD|4WD)\b|\d+인치|롱레인지|스탠다드/g, " ").replace(/\s+/g, " ").trim();
  const rest = (m: string) => family(m);
  const groups = new Map<string, typeof rows>();
  for (const r of rows) {
    const base = r.model.replace(/\b(2WD|AWD|4WD)\b|\d+인치|롱레인지|스탠다드|N라인|GTL|빌트인 캠 미적용|항속형|성능형/g, " ").replace(/\s+/g, " ").trim();
    const k = `${r.maker} ${base}`;
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  const families = [...groups.entries()]
    .filter(([, v]) => v.length >= 3)
    .map(([k, v]) => ({ k, v, min: Math.min(...v.map((r) => r.national!)), max: Math.max(...v.map((r) => r.national!)) }))
    .sort((a, b) => b.max - b.min - (a.max - a.min));
  // 한 가지 조건만 다른 트림 쌍에서 국비가 어느 쪽이 높은지 센다
  const pairs = (differ: (a: string, b: string) => boolean) => {
    let lower = 0, equal = 0, higher = 0;
    for (const [, v] of groups) for (const a of v) for (const b of v) if (a !== b && differ(a.model, b.model)) {
      if (b.national! < a.national!) lower++; else if (b.national! === a.national!) equal++; else higher++;
    }
    return { lower, equal, higher, total: lower + equal + higher };
  };
  const sameBut = (a: string, b: string) => rest(a) === rest(b);
  const wheelP = pairs((a, b) => sameBut(a, b) && drive(a) === drive(b) && battery(a) === battery(b) && wheel(a) > 0 && wheel(b) > wheel(a));
  const driveP = pairs((a, b) => sameBut(a, b) && wheel(a) === wheel(b) && battery(a) === battery(b) && drive(a) === "2WD" && /AWD|4WD/.test(drive(b)));
  const batP = pairs((a, b) => sameBut(a, b) && drive(a) === drive(b) && wheel(a) === wheel(b) && battery(a) === "롱레인지" && battery(b) === "스탠다드");
  const n = (v: number) => v.toLocaleString("ko-KR");
  const summary = families
    .map((f) => `<tr><td>${f.k}</td><td>${f.v.length}개</td><td>${n(f.min)}~${n(f.max)}만원</td><td>${n(f.max - f.min)}만원</td></tr>`)
    .join("\n");
  const detailFamily = families.find((f) => /아이오닉\s?5/.test(f.k)) ?? families[0];
  const detail = [...detailFamily.v]
    .sort((a, b) => b.national! - a.national!)
    .map((r) => `<tr><td>${r.model}</td><td>${n(r.national!)}</td><td>${r.local === null ? "-" : n(r.local)}</td><td>${n(r.conversionNational ?? passengerConversion(r.national!))}</td></tr>`)
    .join("\n");
  const line = (p: { lower: number; equal: number; higher: number; total: number }, what: string) =>
    p.total ? `${what} ${p.total}쌍 중 국비가 낮은 쪽 ${p.lower}쌍, 같은 쪽 ${p.equal}쌍, 높은 쪽 ${p.higher}쌍` : `${what}은 이번 수집값에서 비교할 쌍이 없습니다`;

  return {
    slug: "same-model-different-national-subsidy-by-trim",
    title: "같은 모델인데 국비가 다른 이유: 구동 방식·휠 크기·배터리 트림별 국고보조금 비교",
    description:
      "전기차 국비는 모델이 아니라 트림(세부 모델) 단위로 정해집니다. 같은 차라도 2WD·AWD, 휠 크기, 롱레인지·스탠다드에 따라 국비가 수십만원씩 달라집니다. 누리집 수집값으로 모델 계열별 국비 범위와 트림별 차이를 정리하고, 계약 전에 확인할 점을 안내합니다.",
    category: "차종",
    published: "2026-11-27",
    updated: "2026-11-27",
    keywords: ["전기차 트림별 국비", "전기차 국고보조금 트림", "AWD 보조금 차이", "휠 크기 보조금 차이"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 차종·모델 보조금", url: EV_PORTAL.localPrice },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>견적을 받다 보면 "아이오닉 5 국비 얼마"처럼 모델 이름으로 묻게 되지만, 보조금 표에는 모델이 아니라 <strong>트림(세부 모델) 행</strong>마다 금액이 따로 적혀 있습니다. 구동 방식, 휠 크기, 배터리 용량이 다르면 인증 주행거리와 전비가 달라지고, 국비 산정식의 성능보조금이 이 값에 연동되기 때문입니다. 이 글은 ${CARS_SNAPSHOT.updatedAt} 무공해차 통합누리집 서울 차종·모델 표 수집값(승용 ${rows.length}행)으로 같은 계열 안의 국비 차이를 정리했습니다. 산정식 자체는 <a href="/guide/national-subsidy-calculation-2026">국고보조금 산정 기준</a>에 있습니다.</p>

<h2>1. 모델 계열별 국비 범위</h2>
<p>트림이 3개 이상인 계열만 모았고, 최고와 최저의 차이가 큰 순서입니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>모델 계열</th><th>트림 수</th><th>국비 범위</th><th>최고−최저</th></tr></thead>
<tbody>
${summary}
</tbody>
</table></div>
<p>계열 이름은 누리집 모델명에서 구동·휠·배터리·N라인 같은 표기를 뺀 것입니다. EV3 GT, 아이오닉6 N처럼 이름 자체가 다른 고성능 트림은 별도 계열로 보아 이 표에서 뺐고, 단종 표시가 붙은 행도 제외했습니다.</p>

<h2>2. 한 가지 조건만 다를 때</h2>
<p>다른 조건이 같고 한 가지만 다른 트림끼리 비교한 결과입니다.</p>
<ul>
<li><strong>휠 크기</strong> — ${line(wheelP, "휠이 더 큰 트림과의 비교")}.</li>
<li><strong>구동 방식</strong> — ${line(driveP, "2WD 대비 AWD·4WD 비교")}.</li>
<li><strong>배터리</strong> — ${line(batP, "롱레인지 대비 스탠다드 비교")}.</li>
</ul>
<p>큰 휠과 사륜구동, 작은 배터리는 대체로 인증 전비나 주행거리가 낮게 나와 성능보조금이 줄어드는 방향입니다. 다만 같은 조건에서도 금액이 같은 쌍이 있어, 반드시 계약할 트림의 행으로 확인해야 합니다. 차량 기본가격이 5,300만원 이상이면 가격계수 0.5가 적용돼 국비가 절반 수준이 되므로, 상위 트림일수록 가격 기준도 함께 보세요.</p>

<h2>3. ${detailFamily.k} 트림별 비교</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>트림</th><th>국비</th><th>서울 지방비</th><th>전환지원 국비</th></tr></thead>
<tbody>
${detail}
</tbody>
</table></div>
<p>서울 지방비는 같은 표의 수집값입니다. 지방비는 국비에 비례해 정해지므로 국비 차이가 지방비에서도 이어집니다. 다른 지역은 지역 최대 지방비에 국비 비율을 곱한 비례 추정이며, 서울은 수집값과 일치하지만 다른 지역은 공고 표로 다시 확인해야 합니다. 전환지원 국비는 국비 500만원 이상이면 최대 100만원, 그 미만은 국비에 비례합니다(<a href="/guide/conversion-incentive-100">전환지원금 조건</a>).</p>

<h2>4. 계약 전에 확인할 것</h2>
<ul>
<li>견적서의 차명이 보조금 표의 어느 행인지(구동 방식·휠·배터리까지) 대리점에 확인하기</li>
<li>휠·구동 옵션을 바꾸면 행이 바뀌어 국비가 달라질 수 있음. 옵션 변경 전에 금액 다시 확인</li>
<li>선정 뒤 트림을 바꾸면 국비가 다시 산정될 수 있으니 공고 기준 확인</li>
<li>지역 합산액은 <a href="/car">차종별 국비</a>와 <a href="/calculator">보조금 계산기</a>로 계산하고, 지방비는 거주지 공고 표로 대조</li>
</ul>
`,
    faq: [
      { q: "같은 아이오닉 5인데 왜 견적마다 보조금이 다르나요?", a: "보조금은 트림 행마다 정해집니다. 구동 방식, 휠 크기, 배터리가 다르면 국비가 달라지고 지방비도 국비에 비례해 달라집니다. 견적서의 차명이 보조금 표의 어느 행인지 확인하세요." },
      { q: "휠만 큰 것으로 바꿔도 보조금이 줄어드나요?", a: "휠 크기가 다른 트림은 별도 행으로 인증되며, 수집값에서는 큰 휠 쪽 국비가 낮거나 같은 경우가 많았습니다. 바꾸기 전에 해당 행의 금액을 확인하세요." },
      { q: "서울이 아닌 지역도 트림별 금액이 같은 비율로 달라지나요?", a: "국비는 전국이 같습니다. 지방비는 지역마다 기준액이 달라 이 사이트는 국비 비율로 비례 추정하며, 서울은 수집값과 일치하지만 다른 지역은 공고 표로 확인해야 합니다." },
    ],
  };
}

/**
 * 수입 전기차 국비 글: 브랜드별 국비 범위·구간별 분포·서울 수집 지방비는 빌드 시 cars.json 에서 계산한다.
 * 차량 가격은 쓰지 않는다(모델명에 붙은 가격 표기도 지운다). 국산/수입 구분은 아래 제작사 목록 기준.
 */
const DOMESTIC_MAKERS = ["현대자동차", "기아", "케이지모빌리티", "르노코리아"];
function buildImportNationalGuide(): Guide {
  const all = CARS_SNAPSHOT.rows.filter((r) => r.national !== null && !/단종/.test(r.model));
  const isImport = (m: string) => !DOMESTIC_MAKERS.includes(m);
  const imp = all.filter((r) => isImport(r.maker));
  const dom = all.filter((r) => !isImport(r.maker));
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const clean = (m: string) => esc(m.replace(/\(\s*[\d,]+\s*만원\s*\)/g, "").replace(/\s+/g, " ").trim());
  const med = (v: number[]) => {
    const s = [...v].sort((a, b) => a - b);
    return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2)) : 0;
  };
  const w = (v: number) => `${v.toLocaleString("ko-KR")}만원`;
  const nat = (r: (typeof all)[number]) => r.national as number;
  const carLink = (model: string) => {
    const c = CARS.find((x) => x.national !== null && x.evModels?.includes(model));
    return c ? `<a href="/car/${c.slug}">${clean(model)}</a>` : clean(model);
  };
  const makers = [...new Set(imp.map((r) => r.maker))]
    .map((m) => {
      const rs = imp.filter((r) => r.maker === m);
      const top = [...rs].sort((a, b) => nat(b) - nat(a))[0];
      return { m, rs, min: Math.min(...rs.map(nat)), max: nat(top), med: med(rs.map(nat)), top };
    })
    .sort((a, b) => b.max - a.max);
  const brandTable = makers
    .map((x) => `<tr><td>${esc(x.m)}</td><td>${x.rs.length}</td><td>${x.min === x.max ? w(x.min) : `${w(x.min)} ~ ${w(x.max)}`}</td><td>${w(x.med)}</td><td>${carLink(x.top.model)}</td><td>${x.top.local === null ? "공고 확인" : w(nat(x.top) + x.top.local)}</td></tr>`)
    .join("\n");
  const buckets: { label: string; f: (v: number) => boolean }[] = [
    { label: "500만원 이상", f: (v) => v >= 500 },
    { label: "400~499만원", f: (v) => v >= 400 && v < 500 },
    { label: "300~399만원", f: (v) => v >= 300 && v < 400 },
    { label: "200~299만원", f: (v) => v >= 200 && v < 300 },
    { label: "200만원 미만", f: (v) => v < 200 },
  ];
  const bucketTable = buckets
    .map((b) => `<tr><td>${b.label}</td><td>${imp.filter((r) => b.f(nat(r))).length}</td><td>${dom.filter((r) => b.f(nat(r))).length}</td></tr>`)
    .join("\n");
  const impMed = med(imp.map(nat));
  const domMed = med(dom.map(nat));
  const impMax = Math.max(...imp.map(nat));
  const imp500 = imp.filter((r) => nat(r) >= 500).length;
  const dom500 = dom.filter((r) => nat(r) >= 500).length;
  const domMakers = [...new Set(dom.map((r) => r.maker))].join("·");
  const discontinued = CARS_SNAPSHOT.rows.filter((r) => /단종/.test(r.model));
  const discImp = discontinued.filter((r) => isImport(r.maker));
  const allDiscMakers = [...new Set(discImp.map((r) => r.maker))].filter((m) => !imp.some((r) => r.maker === m));
  const below300 = imp.filter((r) => nat(r) < 300).length;
  const impCars = CARS.filter((c) => c.national !== null && c.evModels?.some((m) => imp.some((r) => r.model === m)));
  const impCarLinks = impCars.map((c) => `<a href="/car/${c.slug}">${esc(carName(c))}</a>`).join(", ");

  return {
    slug: "imported-ev-national-subsidy-by-brand",
    title: `수입 전기차 국비 한눈에: 브랜드별 국고보조금 범위와 국산 차와의 분포 비교 (${imp.length}개 트림)`,
    description: `무공해차 통합누리집 서울 차종·모델 표 수집값으로 수입 전기차 ${makers.length}개 제작·수입사, ${imp.length}개 트림의 국비 범위와 중간값, 국비 최고 트림의 서울 국비+지방비, 국산 차와의 금액 구간별 분포를 정리했습니다. 차량 가격은 공식 표로 확인해야 합니다.`,
    category: "차종",
    published: "2026-12-01",
    updated: "2026-12-01",
    keywords: ["수입 전기차 보조금", "수입차 국고보조금", "테슬라 BMW 볼보 보조금", "수입 전기차 국비 비교"],
    sources: [
      { title: "무공해차 통합누리집 · 차종별 보조금(지자체별 차종·모델 보조금)", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>수입 전기차를 알아보면 "국비가 국산 차보다 왜 이렇게 적나"라는 질문이 먼저 나옵니다. 이 글은 ${CARS_SNAPSHOT.updatedAt} 무공해차 통합누리집 서울 차종·모델 표 수집값(승용, 단종 표시 행 제외)으로 수입 전기차 ${imp.length}개 트림의 국비를 브랜드별로 묶었습니다. 금액은 트림 행마다 정해지므로 <strong>계약할 트림 이름으로 다시 확인</strong>해야 하고, 차량 가격은 이 글에 적지 않았으니 제작·수입사 공식 표를 보세요.</p>

<h2>1. 수입과 국산, 국비 구간별 분포</h2>
<div class="table-wrap"><table>
<thead><tr><th>국비 구간</th><th>수입 트림</th><th>국산 트림</th></tr></thead>
<tbody>
${bucketTable}
</tbody>
</table></div>
<p>수입 트림 국비의 중간값은 ${w(impMed)}, 국산(${esc(domMakers)}) 트림은 ${w(domMed)}입니다. 국비 500만원 이상 트림은 수입 ${imp500}개, 국산 ${dom500}개이고, 수입 트림 가운데 가장 높은 국비는 ${w(impMax)}입니다. 수입 트림 ${imp.length}개 가운데 ${below300}개(${Math.round((below300 / Math.max(imp.length, 1)) * 100)}%)가 300만원 미만입니다. 표의 구분은 누리집 제작·수입사 표기를 기준으로 했습니다.</p>
<p>누리집 표에서 '(단종)' 표시가 붙은 행 ${discontinued.length}개(수입 ${discImp.length}개)는 계약 대상이 아닐 수 있어 집계에서 뺐습니다.${allDiscMakers.length ? ` ${allDiscMakers.map(esc).join("·")}는 수집 시점에 모든 행에 단종 표시가 있어 아래 브랜드 표에 나오지 않습니다. 새 행이 생기면 다음 수집 때 반영됩니다.` : ""}</p>

<h2>2. 브랜드별 국비 범위</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>제작·수입사</th><th>트림</th><th>국비 범위</th><th>중간값</th><th>국비 최고 트림</th><th>그 트림 서울 국비+지방비</th></tr></thead>
<tbody>
${brandTable}
</tbody>
</table></div>
<p>마지막 열은 서울 표에 함께 수집된 지방비를 더한 값이라 서울에서만 맞습니다. 다른 지역의 차종별 지방비는 그 지역 지방비 최대 × 차종 국비 ÷ ${LOCAL_REF_NATIONAL}의 비례 추정이니 지역 페이지와 공고의 공식 표로 다시 확인하세요. 같은 모델 안의 트림별 차이는 <a href="/guide/same-model-different-national-subsidy-by-trim">트림별 국비 차이</a>에 있습니다.</p>
${impCarLinks ? `<p>이 사이트에서 차종별 해설과 지역별 예상 지원액을 볼 수 있는 수입 차종: ${impCarLinks}.</p>` : ""}

<h2>3. 브랜드마다 국비가 다른 이유</h2>
<p>국비는 지침의 산정식에 따라 트림별로 정해집니다. 주행거리·전비로 정하는 성능보조금에 배터리 관련 계수와 사후관리 계수를 곱하고, 차량 기본가격 구간에 따른 가격계수를 적용한 뒤 인센티브를 더하는 구조입니다(<a href="/guide/national-subsidy-calculation-2026">국고보조금 산정 기준</a>). 누리집 표에는 최종 금액만 있어 어느 항목이 얼마나 반영됐는지는 이 수집값으로 나눌 수 없습니다. 특정 브랜드 사례는 <a href="/guide/why-tesla-subsidy-is-low">테슬라 보조금이 낮은 이유</a>에서 다룹니다.</p>

<h2>4. 국비가 낮으면 함께 줄어드는 것</h2>
<p>서울 표에서는 차종별 지방비가 국비에 비례해 정해져 있어 국비가 낮은 트림은 지방비도 낮습니다(다른 지역은 공고 확인). 전환지원 국비(3년 이상 보유한 내연기관차 처분 시)도 국비 500만원 미만이면 국비 ÷ 500 비율로 줄어, 수입 트림 최고 국비 ${w(impMax)}이면 ${w(passengerConversion(impMax))}, 중간값 ${w(impMed)}이면 ${w(passengerConversion(impMed))}입니다(<a href="/guide/conversion-incentive-100">전환지원금 조건</a>). 보조금 합계로 비교할 때는 국비만이 아니라 이 두 항목까지 같이 봐야 합니다.</p>

<h2>5. 수입 전기차 계약 전에 확인할 것</h2>
<ul>
<li>견적의 트림 이름이 누리집 표의 행 이름(연식 표기 포함)과 정확히 같은지</li>
<li>같은 모델에 연식이 다른 행이 함께 있으면 출고될 차가 어느 행인지</li>
<li>차량 기본가격과 가격계수 구간은 제작·수입사 공식 표와 공고로 확인</li>
<li>보조금이 나오지 않을 때의 계약 처리(<a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점에 확인할 질문 10가지</a>)</li>
</ul>
`,
    faq: [
      { q: "수입 전기차도 보조금을 받을 수 있나요?", a: "누리집 표에 국비가 적힌 트림이면 받을 수 있습니다. 금액은 트림 행마다 다르고 지방비·전환지원 국비도 국비에 따라 달라지니 계약할 트림 이름으로 확인하세요." },
      { q: "같은 브랜드인데 트림마다 국비가 왜 다르죠?", a: "국비는 주행거리·전비, 배터리 관련 계수, 가격계수 등에 따라 트림 단위로 산정됩니다. 연식 표기가 다른 행도 금액이 다를 수 있습니다." },
      { q: "표의 서울 국비+지방비를 다른 지역에도 쓸 수 있나요?", a: "아닙니다. 서울 표에서 수집한 지방비를 더한 값이라 서울에만 맞습니다. 다른 지역은 지역 페이지의 추정값과 공고의 공식 표를 확인하세요." },
    ],
  };
}

/** 지방비 분포 글: 금액 구간별 시·군·구 수와 시·도 안 편차는 빌드 시 local-price.json 에서 계산한다(차종 지방비는 비례 추정) */
function buildLocalDistributionGuide(): Guide {
  const lp = getLocalPriceSnapshot();
  const rows = lp.rows.filter((r) => r.amount !== null);
  const n = (v: number) => v.toLocaleString("ko-KR");
  const amounts = rows.map((r) => r.amount!).sort((a, b) => a - b);
  const median = amounts[Math.floor(amounts.length / 2)];
  const unit = (r: (typeof rows)[number]) => (r.single ? r.sido : `${r.sido}/${r.sigungu}`);
  const units = new Set(rows.map(unit)).size;
  const topNational = TOP_CAR?.national ?? null;
  const name = (r: (typeof rows)[number]) => {
    const sido = getSido(r.sido);
    if (!sido) return r.sigungu;
    return r.single ? `<a href="/region/${sido.slug}">${sido.short} 전역</a>` : `<a href="${sigunguPath(sido.slug, r.sigungu)}">${sido.short} ${r.sigungu}</a>`;
  };
  const bands: [number, number][] = [[0, 200], [200, 300], [300, 400], [400, 500], [500, 600], [600, 700], [700, Infinity]];
  const bandRows = bands
    .map(([lo, hi]) => {
      const mine = rows.filter((r) => r.amount! >= lo && r.amount! < hi).sort((a, b) => b.amount! - a.amount!);
      const label = hi === Infinity ? `${n(lo)}만원 이상` : `${n(lo)}~${n(hi - 1)}만원`;
      if (!mine.length) return `<tr><td>${label}</td><td>0곳</td><td>0건</td><td>-</td><td>-</td></tr>`;
      const lo2 = Math.min(...mine.map((r) => r.amount!));
      const hi2 = Math.max(...mine.map((r) => r.amount!));
      const est = topNational === null ? "-" : lo2 === hi2 ? `${n(estimateLocal(lo2, topNational))}만원` : `${n(estimateLocal(lo2, topNational))}~${n(estimateLocal(hi2, topNational))}만원`;
      const seen = new Set<string>();
      const examples = mine.filter((r) => (seen.has(unit(r)) ? false : (seen.add(unit(r)), true))).slice(0, 3).map(name).join(", ");
      return `<tr><td>${label}</td><td>${mine.length}곳</td><td>${new Set(mine.map(unit)).size}건</td><td>${est}</td><td>${examples}</td></tr>`;
    })
    .join("\n");
  const empty = bands.filter(([lo, hi]) => !rows.some((r) => r.amount! >= lo && r.amount! < hi)).map(([lo, hi]) => (hi === Infinity ? `${n(lo)}만원 이상` : `${n(lo)}~${n(hi - 1)}만원`));
  const spread = summarizeBySido(lp.rows)
    .filter((x) => x.min !== null && x.max !== null && x.max > x.min)
    .sort((a, b) => b.max! - b.min! - (a.max! - a.min!));
  const spreadText = spread.slice(0, 3).map((x) => `${x.short} ${n(x.min!)}~${n(x.max!)}만원(차이 ${n(x.max! - x.min!)}만원)`).join(", ");
  const topSido = (f: (a: number) => boolean) => {
    const count = new Map<string, number>();
    for (const r of rows) if (f(r.amount!)) { const k = getSido(r.sido)?.short ?? r.sido; count.set(k, (count.get(k) ?? 0) + 1); }
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k}(${v}곳)`).join("·") || "해당 없음";
  };
  const minRow = rows.reduce((a, r) => (r.amount! < a.amount! ? r : a));
  const maxRow = rows.reduce((a, r) => (r.amount! > a.amount! ? r : a));

  return {
    slug: "local-subsidy-distribution-by-district",
    title: "전국 시·군·구 전기차 지방비 분포: 금액 구간별 지역 수와 같은 시·도 안의 차이",
    description:
      "전국 229개 시·군·구의 승용 전기차 지방비 최대액을 금액 구간으로 나눠 지역 수, 대표 차종 기준 추정 지방비, 구간별 예시 지역을 정리했습니다. 같은 시·도 안에서도 지방비 차이가 큰 곳과 이 숫자를 읽을 때 주의할 점을 함께 안내합니다.",
    category: "지역",
    published: "2026-12-04",
    updated: "2026-12-04",
    keywords: ["전기차 지방비 순위", "전기차 지방비 분포", "시군구 전기차 보조금 비교", "전기차 지방비 많은 지역"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 차종·모델 보조금", url: EV_PORTAL.localPrice },
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
    ],
    body: `
<p>전기차 보조금 중 국비는 전국이 같지만 지방비는 시·군·구마다 다릅니다. 이 글은 ${lp.updatedAt} 기준 누리집 수집값으로 전국 ${rows.length}개 시·군·구의 승용 지방비 최대액이 어떻게 분포하는지 정리했습니다. 가장 낮은 곳은 ${name(minRow)} ${n(minRow.amount!)}만원, 가장 높은 곳은 ${name(maxRow)} ${n(maxRow.amount!)}만원이고, 시·군·구를 금액순으로 세웠을 때 가운데 값은 ${n(median)}만원입니다.</p>
<p>여기서 '지방비 최대'는 누리집 지자체별 표에서 국비가 가장 높은 차종(국비 ${n(LOCAL_REF_NATIONAL)}만원) 행의 지방비입니다. 대부분의 차종은 이보다 적게 받으므로, 실제 차종 금액은 아래 표의 추정 열과 거주지 공고 표로 확인하세요.</p>

<h2>1. 금액 구간별 분포</h2>
<p>'시·군·구 수'는 지역 단위로, '공고 수'는 같은 공고를 쓰는 지역을 하나로 센 값입니다. 서울처럼 시 전체가 공고 하나로 움직이는 곳은 구가 많아도 공고는 1건입니다. 전체 ${rows.length}곳은 공고 기준 ${units}건입니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지방비 최대</th><th>시·군·구 수</th><th>공고 수</th><th>${TOP_CAR ? `${TOP_CAR.model} 기준 추정` : "대표 차종 추정"}</th><th>예시(높은 순)</th></tr></thead>
<tbody>
${bandRows}
</tbody>
</table></div>
<p>추정 열은 ${TOP_CAR_LABEL} 기준으로 지방비 최대액 × 국비 ÷ ${n(LOCAL_REF_NATIONAL)}을 계산한 비례 추정입니다. 서울은 수집값과 일치했지만 다른 지역은 공고 표로 다시 확인해야 합니다.${empty.length ? ` 이번 수집값에서 ${empty.join(", ")} 구간에 해당하는 지역은 없습니다.` : ""}</p>

<p>분포를 보면 지방비 최대 300만원 미만인 시·군·구가 ${rows.filter((r) => r.amount! < 300).length}곳, 600만원 이상이 ${rows.filter((r) => r.amount! >= 600).length}곳으로 양쪽에 몰려 있고 그 사이는 ${rows.filter((r) => r.amount! >= 300 && r.amount! < 600).length}곳입니다. 300만원 미만 쪽은 ${topSido((a) => a < 300)}, 600만원 이상 쪽은 ${topSido((a) => a >= 600)} 순으로 지역이 많습니다. 다만 이 차이를 지역 예산이나 정책의 우열로 해석할 근거는 이 표에 없으며, 공고 대수와 잔여는 별개입니다.</p>

<h2>2. 같은 시·도 안에서도 차이가 큰 곳</h2>
<p>시·군별로 공고를 따로 내는 도 지역은 같은 도 안에서도 금액이 크게 갈립니다. 차이가 큰 순서로 ${spreadText || "해당 시·도가 없습니다"}입니다. 시·도 평균이나 대표값만 보고 판단하면 내 시·군과 차이가 날 수 있으니 시·군 페이지에서 직접 확인하세요. 공고 방식별 차이는 <a href="/guide/ev-subsidy-notice-patterns-by-sido">시·도별 공고 방식</a>에, 도별 시·군 비교는 각 도의 <a href="/guide/gyeonggi-ev-subsidy-by-city-2026">시·군별 비교 글</a>에 있습니다.</p>

<h2>3. 이 숫자를 읽을 때 주의할 점</h2>
<ul>
<li><strong>금액이 높아도 물량이 남아 있다는 뜻은 아닙니다.</strong> 지방비가 높은 지역은 공고 대수가 적은 경우도 있어 잔여와 신청마감 표시를 함께 봐야 합니다.</li>
<li><strong>지방비는 주소지 기준입니다.</strong> 금액이 높은 지역으로 신청하려면 그 지역 공고가 정한 거주 기간(대개 30일 이상, 지자체별 상이)을 채워야 합니다(<a href="/guide/ev-subsidy-common-mistakes">자주 하는 실수</a>).</li>
<li><strong>차종별 금액은 비례합니다.</strong> 국비가 낮은 차종은 지방비도 그 비율만큼 낮아집니다. 계약할 차종의 국비는 <a href="/car">차종별 국비</a>에서 보세요.</li>
<li><strong>추가 지원은 별도입니다.</strong> 전환지원이나 지자체 추가 인센티브는 이 표에 들어 있지 않습니다(<a href="/guide/local-extra-incentives">지자체 추가 인센티브</a>).</li>
</ul>

<h2>4. 내 지역 금액 확인하는 순서</h2>
<ol>
<li><a href="/region">지역별 보조금</a>에서 시·도와 시·군·구를 골라 지방비 최대, 합산 예상, 잔여를 확인합니다.</li>
<li><a href="/calculator">보조금 계산기</a>에 차종과 지역을 넣어 비례 추정액을 봅니다.</li>
<li>계약 전 거주지 공고문의 금액표에서 같은 차종 행을 찾아 대조합니다.</li>
</ol>
`,
    faq: [
      { q: "지방비가 가장 높은 지역은 어디인가요?", a: `${lp.updatedAt} 수집값 기준 승용 지방비 최대액이 가장 높은 곳은 ${getSido(maxRow.sido)?.short ?? ""} ${maxRow.sigungu} ${n(maxRow.amount!)}만원입니다. 다만 공고 대수와 잔여, 거주 요건을 함께 봐야 하며 값은 수집 때마다 바뀔 수 있습니다.` },
      { q: "지방비 최대액을 받을 수 있나요?", a: `지방비 최대는 국비가 가장 높은 차종(${n(LOCAL_REF_NATIONAL)}만원) 행의 값이라 대부분의 차종은 이보다 적습니다. 차종 지방비는 국비 비율에 비례하므로 계산기나 공고 금액표로 확인하세요.` },
    ],
  };
}

/**
 * 마감·재개 이력 글: 신청마감 표시가 풀린 날(재개), 다시 붙은 날, 같은 시기 공고 물량·차수 변경, 지금 마감 표시가 없는 공고는
 * 빌드 시 remain-history.json·remain.json 에서 계산한다. 같은 시기에 관측된 변화만 적고 이유는 해석하지 않는다.
 */
function buildReopenHistoryGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const at = formatFetchedAt(snap.fetchedAt);
  const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;
  const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const n = (v: number | null) => (v === null ? "-" : `${v.toLocaleString("ko-KR")}대`);
  const regions = passengerRows(snap.rows)
    .map((r) => ({ r, pts: historyFor(r) }))
    .map((x) => ({ ...x, f: historyFacts(x.pts) }))
    .filter((x): x is { r: RemainRow; pts: ReturnType<typeof historyFor>; f: NonNullable<ReturnType<typeof historyFacts>> } => x.f !== null);
  type Ep = { r: RemainRow; reopen: string; reclose: string | null; open: number; change: string; closedNow: boolean };
  const eps: Ep[] = [];
  for (const { r, pts, f } of regions) {
    for (let i = 1; i < pts.length; i++) {
      if (!(pts[i - 1].closed && !pts[i].closed)) continue;
      const reopen = pts[i].date;
      const next = pts.slice(i + 1).find((p) => p.closed);
      const near = f.quotaChanges.filter((c) => Math.abs(days(c.date, reopen)) <= 3);
      const change = near.length
        ? near
            .map((c) => (c.from !== c.to ? `공고 ${n(c.from)}→${n(c.to)}` : `차수 ${c.roundsFrom}→${c.roundsTo}`))
            .join(", ")
        : "관측 안 됨";
      eps.push({ r, reopen, reclose: next?.date ?? null, open: days(reopen, next?.date ?? f.last.date), change, closedNow: f.last.closed });
    }
  }
  const total = regions.length;
  const closedAtStart = regions.filter((x) => x.f.first.closed).length;
  const closedNow = regions.filter((x) => x.f.last.closed).length;
  const reopenedRegions = new Set(eps.map((e) => `${e.r.sido}|${e.r.region}`)).size;
  const withChange = eps.filter((e) => e.change !== "관측 안 됨").length;
  const closedAgain = eps.filter((e) => e.reclose !== null);
  const openDays = closedAgain.map((e) => e.open).sort((a, b) => a - b);
  const medOpen = openDays.length ? openDays[Math.floor((openDays.length - 1) / 2)] : null;
  const within7 = closedAgain.filter((e) => e.open <= 7).length;
  const start = regions.map((x) => x.f.first.date).sort()[0] ?? "";
  const recent = [...eps].sort((a, b) => b.reopen.localeCompare(a.reopen)).slice(0, 12);
  const recentTable = recent
    .map((e) => `<tr><td>${e.r.sido} ${regionLink(e.r)}</td><td>${md(e.reopen)}</td><td>${e.reclose ? `${md(e.reclose)} (${e.open}일 뒤)` : "아직 없음"}</td><td>${e.change}</td><td>${e.closedNow ? "마감 표시" : "마감 표시 없음"}</td></tr>`)
    .join("\n");
  const openNow = regions
    .filter((x) => !x.f.last.closed)
    .map((x) => `<tr><td>${x.r.sido} ${regionLink(x.r)}</td><td>${n(x.r.announced)}</td><td>${n(x.r.remaining)}</td><td>${x.f.last.deadline || "-"}</td></tr>`)
    .join("\n");

  return {
    slug: "ev-subsidy-reopened-regions-history",
    title: "전기차 보조금 접수 마감 뒤 다시 열린 지역 찾는 법: 누리집 마감·재개 이력 읽기",
    description: `누리집의 '신청마감' 표시는 한 번 붙으면 끝이 아니라 풀렸다가 다시 붙기도 합니다. ${md(start)}부터 수집한 승용 공고 ${total}곳의 마감·재개 이력을 집계해 다시 열린 횟수와 열려 있던 기간, 최근 재개된 곳, 지금 마감 표시가 없는 공고를 정리하고 지역 페이지에서 이력을 읽는 법을 안내합니다. 재개 이유는 공고문으로 확인해야 합니다.`,
    category: "신청",
    published: "2026-12-08",
    updated: "2026-12-08",
    keywords: ["전기차 보조금 재공고", "전기차 보조금 다시 접수", "전기차 보조금 마감 후 추가", "전기차 보조금 접수 재개"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>거주지 공고에 '신청마감'이 붙어 있으면 올해는 끝났다고 생각하기 쉽습니다. 하지만 누리집 값을 매일 모아 보면 마감 표시가 풀렸다가 며칠 또는 몇 주 뒤 다시 붙는 공고가 적지 않습니다. 이 글은 이 사이트가 ${md(start)}부터 수집한 승용 공고 ${total}곳의 이력으로 그 흐름을 집계했습니다. <strong>날짜는 수집한 날이고, 왜 다시 열렸는지는 수집값으로 알 수 없어 적지 않았습니다.</strong> 이유와 접수 조건은 해당 공고문으로 확인하세요.</p>

<h2>1. '신청마감' 표시와 이력이 뜻하는 것</h2>
<p>누리집 지급현황 표의 비고에는 공고별 접수 기간과 '신청마감' 같은 상태가 적힙니다. 이 사이트는 그 표시가 바뀐 날만 이력으로 남깁니다. 표시가 풀린 날을 '재개', 다시 붙은 날을 '재마감'으로 부릅니다. 수집 시각은 행정기관 처리 시각이 아니고, 표시가 풀렸다는 것만으로 지금 접수할 수 있다는 뜻도 아닙니다. 차수(몇 번째 공고인지)와 공고 물량 변화도 같은 이력에 기록됩니다(<a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>).</p>

<h2>2. 숫자로 본 마감과 재개</h2>
<p>${at} 기준 승용 공고 ${total}곳 가운데 관측 첫날 이미 마감 표시가 있던 곳은 ${closedAtStart}곳, 지금 마감 표시가 있는 곳은 ${closedNow}곳입니다. 관측 기간에 한 번 이상 재개된 공고는 ${reopenedRegions}곳(재개 ${eps.length}회)입니다. 재개 ${eps.length}회 중 ${withChange}회는 재개일 앞뒤 3일 안에 공고 물량이나 차수 변경이 함께 관측됐습니다.${medOpen !== null ? ` 재개된 뒤 다시 마감 표시가 붙은 ${closedAgain.length}회를 보면 열려 있던 기간의 중간값은 ${medOpen}일이고, ${within7}회는 7일 안에 다시 닫혔습니다.` : ""}</p>
<p>재개가 짧게 끝나는 경우가 있어, 마감 표시가 풀린 것을 알아도 대리점 접수 일정이 맞지 않으면 놓칠 수 있습니다. 잔여 0과 마감 표시가 따로 움직이는 점은 <a href="/guide/ev-subsidy-sold-out-region-types">잔여 물량이 먼저 0이 된 지역 유형</a>에 정리했습니다.</p>

<h2>3. 최근 다시 열린 곳</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>재개 표시</th><th>재마감 표시</th><th>같은 시기 관측된 변화</th><th>지금</th></tr></thead>
<tbody>
${recentTable}
</tbody>
</table></div>
<p>'같은 시기 관측된 변화'는 재개일 앞뒤 3일 안에 기록된 공고 물량·차수 변경입니다. 두 변화가 같은 시기에 관측됐다는 뜻일 뿐 하나가 다른 하나의 이유라는 뜻은 아닙니다.</p>

<h2>4. 지금 마감 표시가 없는 공고</h2>
${openNow ? `<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>공고</th><th>출고잔여</th><th>누리집 접수 기한 표시</th></tr></thead>
<tbody>
${openNow}
</tbody>
</table></div>` : "<p>수집 시점에 마감 표시가 없는 승용 공고가 없습니다.</p>"}
<p>마감 표시가 없어도 물량이 소진됐거나 대기 접수만 받는 공고가 있습니다. 접수 가능 여부는 <a href="${EV_PORTAL.remain}" target="_blank" rel="noopener noreferrer">누리집 원표</a>와 공고문, 대리점으로 확인하세요.</p>

<h2>5. 지역 페이지에서 이력 읽는 법</h2>
<ul>
<li>시·군 페이지의 '보조금 물량 흐름'에 공고 물량 변경일, 마감·재개 표시일, 주간 접수·출고 표가 있습니다.</li>
<li>재개가 여러 번 기록된 지역은 공고문에서 차수별 접수 기간을 먼저 확인하세요.</li>
<li>잔여와 접수 현황 읽는 법은 <a href="/guide/how-to-check-remaining-quota">잔여 물량 확인법</a>에 있습니다. 이 사이트는 다음 재개 시점을 예측하지 않습니다.</li>
</ul>
`,
    faq: [
      { q: "마감 표시가 풀리면 바로 신청할 수 있나요?", a: "표시가 풀렸다는 것만으로 접수 가능을 뜻하지 않습니다. 추가 공고의 접수 기간·대상·물량을 공고문에서 확인하고, 대리점을 통해 접수 가능 여부를 확인하세요." },
      { q: "우리 지역이 다시 열릴지 미리 알 수 있나요?", a: "수집값으로는 알 수 없고 이 사이트는 예측하지 않습니다. 지자체 공고·공지와 지역 페이지의 이력을 주기적으로 확인하는 방법이 현실적입니다." },
      { q: "표의 날짜는 지자체가 공고한 날인가요?", a: "아닙니다. 이 사이트가 누리집 값을 수집해 표시 변화를 기록한 날이라 실제 공고일·처리일과 다를 수 있습니다." },
    ],
  };
}

/** 이사 글: 공고 방식별 시·도·시·군·구 수는 빌드 시 local-price 스냅샷에서 계산한다. 처리 결과는 단정하지 않는다 */
function buildMovingGuide(): Guide {
  const lp = getLocalPriceSnapshot();
  const summaries = summarizeBySido(lp.rows).filter((x) => x.known > 0);
  const single = summaries.filter((x) => x.uniform);
  const perCity = summaries.filter((x) => !x.uniform);
  const districts = (xs: typeof summaries) => xs.reduce((a, x) => a + x.count, 0);

  return {
    slug: "moving-after-ev-subsidy-application",
    title: "전기차 보조금 신청 뒤 이사하면: 접수·선정·출고·지급 단계별로 확인할 것과 문의처",
    description:
      "전기차 보조금은 주소지 공고 기준이라, 신청한 뒤 지급 전에 주소가 바뀌면 처리가 달라질 수 있습니다. 같은 공고 안 이사인지 다른 공고로 넘어가는지 구분하는 법, 접수·선정·출고·지급 단계별로 확인할 것, 지급 뒤 이사할 때 볼 조항을 정리했습니다. 처리 결과는 지자체 공고와 담당 부서 답변이 기준입니다.",
    category: "신청",
    published: "2026-12-11",
    updated: "2026-12-11",
    keywords: ["전기차 보조금 이사", "전기차 보조금 주소 변경", "보조금 신청 후 전입", "전기차 보조금 주소 이전"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 차종·모델 보조금", url: EV_PORTAL.localPrice },
    ],
    body: `
<p>지방비는 주민등록상 주소지(법인은 사업장 소재지) 공고를 따릅니다. 그래서 보조금을 신청한 뒤 차를 받고 지급이 끝나기 전에 이사하면 "어느 공고로 처리되느냐"가 문제가 됩니다. 이 글은 이사 시점을 단계별로 나눠 확인할 것을 정리했습니다. 처리 방식은 지침과 지자체 공고, 담당 부서 판단에 따라 다르므로 아래 내용은 <strong>무엇을 물어봐야 하는지</strong>를 정리한 것이고 결과를 보장하지 않습니다. 보조금을 더 받으려고 주소를 옮기는 경우는 <a href="/guide/seoul-vs-gyeonggi-vs-rural">지역별 차이 글</a>에서 따로 다룹니다.</p>

<h2>1. 먼저 구분할 것: 같은 공고 안인가</h2>
<p>이사가 공고를 바꾸는지는 시·도의 공고 방식에 따라 다릅니다. ${lp.updatedAt} 누리집 수집값 기준입니다.</p>
<div class="table-wrap"><table>
<thead><tr><th>공고 방식</th><th>시·도</th><th>시·군·구 수</th><th>시·도 안 이사</th></tr></thead>
<tbody>
<tr><td>시·도 단일 공고</td><td>${single.map((x) => x.short).join("·")}</td><td>${districts(single)}곳</td><td>구·군을 옮겨도 같은 공고</td></tr>
<tr><td>시·군별 공고</td><td>${perCity.map((x) => x.short).join("·")}</td><td>${districts(perCity)}곳</td><td>시·군 경계를 넘으면 다른 공고</td></tr>
</tbody>
</table></div>
<p>같은 공고 안의 이사라면 금액과 물량은 그대로이고 주소 표기와 서류만 맞추면 되는 경우가 많습니다. 다른 시·도로 가거나, 도 지역에서 시·군 경계를 넘으면 공고가 바뀌므로 아래 단계별 확인이 필요합니다. 공고 방식은 <a href="/guide/ev-subsidy-notice-patterns-by-sido">시·도별 공고 방식</a>에 정리돼 있습니다.</p>

<h2>2. 단계별로 확인할 것</h2>
<div class="table-wrap"><table>
<thead><tr><th>이사 시점</th><th>문제가 되는 지점</th><th>확인할 곳</th></tr></thead>
<tbody>
<tr><td>접수 전</td><td>새 주소지 공고의 거주 기간(대개 30일 이상, 지자체별 상이) 충족 여부</td><td>새 주소지 공고문</td></tr>
<tr><td>접수 뒤 선정 전</td><td>기존 접수를 유지할 수 있는지, 취소 뒤 새 주소지에 다시 접수해야 하는지</td><td>기존 지자체 담당 부서, 대리점</td></tr>
<tr><td>선정 뒤 출고 전</td><td>차량 등록 주소가 선정 지자체와 달라지는 문제, 선정 유지 여부</td><td>선정 지자체 담당 부서</td></tr>
<tr><td>출고·등록 뒤 지급 전</td><td>등록증 주소와 신청 주소 불일치로 지급이 보류될 수 있음</td><td>대리점(지급 신청 담당), 지자체</td></tr>
<tr><td>지급 뒤</td><td>관내 운행 기간 등 공고의 사후 조건</td><td>지급 지자체 공고문</td></tr>
</tbody>
</table></div>

<h2>3. 접수부터 지급 전까지: 이사 계획을 먼저 알린다</h2>
<p>신청서와 계약서, 차량 등록증의 명의와 주소는 서로 맞아야 합니다. 출고·등록 뒤 지급 신청 서류를 낼 때 등록증의 주소가 신청 때와 달라지면 지급이 보류될 수 있다는 점은 <a href="/guide/ev-subsidy-documents-checklist">서류 체크리스트</a>에서도 짚었습니다. 이사 날짜가 정해졌다면 접수 전에 대리점에 알리고, 어느 주소로 접수·등록할지 먼저 정하는 것이 안전합니다.</p>
<p>이미 접수나 선정이 끝난 뒤라면 전입 신고 전에 선정 지자체 담당 부서에 처리 방법을 묻는 것이 순서입니다. 전입을 먼저 해 버리면 기존 공고의 거주 요건과 새 공고의 거주 요건을 모두 채우지 못하는 상태가 될 수 있습니다. 담당 부서 연락처는 공고문 하단에 있습니다(<a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>).</p>
<p>새 주소지에서 다시 접수하게 되면 금액과 물량을 처음부터 다시 확인해야 합니다. 새 공고의 지방비, 출고잔여와 신청마감 표시, 접수 기간이 기존 공고와 다를 수 있고, 재접수 순번은 새로 매겨지는 것이 일반적입니다. 새 주소지 공고가 이미 마감됐다면 추경이나 취소분 재공고를 기다려야 할 수도 있습니다(<a href="/guide/ev-subsidy-selection-cancellation-reasons">선정 취소·반려 유형</a>).</p>

<h2>4. 지급 뒤 이사: 환수 사유인가</h2>
<p>다른 지역으로 이사하는 것 자체는 환수 사유가 아닙니다. 다만 일정 기간 관내 운행이나 신고를 요구하는 지자체 공고가 있으니, 지급받은 지자체 공고의 사후 관리 조항을 확인하세요. 의무운행기간 8년 동안 수출·말소처럼 환수가 생기는 경우와 국내 매매처럼 승계되는 경우는 <a href="/guide/delivery-deadline-mandatory-period-refund">출고기한·의무운행 정리</a>에 있습니다.</p>

<h2>5. 담당 부서에 물어볼 질문</h2>
<ul>
<li>이사하면 지금 접수(또는 선정)가 유지되는가, 취소 뒤 새 주소지에서 다시 접수해야 하는가</li>
<li>지방비는 어느 지자체 공고 금액으로 지급되는가</li>
<li>전입 신고와 차량 등록 중 어느 것을 먼저 해야 하는가</li>
<li>지급 뒤 관내 운행 기간이나 신고 의무가 있는가</li>
</ul>
<p>답은 문자나 공문처럼 남는 형태로 받아 두세요. 새 주소지의 금액과 잔여는 <a href="/region">지역별 보조금</a>에서 미리 볼 수 있습니다.</p>
`,
    faq: [
      { q: "선정된 뒤 다른 시로 이사하면 보조금이 취소되나요?", a: "지자체마다 처리가 다릅니다. 선정 유지 여부와 새 주소지에서 다시 접수해야 하는지는 선정 지자체 담당 부서에 전입 신고 전에 확인하세요." },
      { q: "서울 안에서 구만 옮기면 문제가 없나요?", a: "누리집 수집값 기준 서울은 시 전체가 공고 하나로 운영돼 구를 옮겨도 같은 공고입니다. 다만 신청서·등록증의 주소 표기는 맞아야 하므로 대리점에 알리세요." },
      { q: "보조금을 받은 뒤 이사하면 돌려줘야 하나요?", a: "이사 자체는 환수 사유가 아닙니다. 다만 관내 운행 기간 같은 사후 조건을 둔 공고가 있으니 지급받은 지자체 공고를 확인하세요." },
    ],
  };
}

/** 비례 관계 글: 서울 수집값(cars.json)과 추정식(estimateLocal) 대조는 빌드 시 계산한다. 다른 지역은 검증하지 않았음을 밝힌다 */
function buildProportionalCheckGuide(): Guide {
  const seoulMax = getLocalPriceSnapshot().rows.find((r) => r.sido === "seoul")?.amount ?? null;
  // 지방비 0원 행은 누리집에 새로 올라와 지방비가 아직 정해지지 않은 모델이라 테스트(tests/subsidy.test.ts)와 같이 대조에서 뺀다
  const zero = CARS_SNAPSHOT.rows.filter((r) => r.national !== null && r.local === 0).length;
  const rows = CARS_SNAPSHOT.rows.filter((r) => r.national !== null && r.local !== null && r.local > 0);
  const n = (v: number) => v.toLocaleString("ko-KR");
  const est = (national: number) => (seoulMax === null ? null : estimateLocal(seoulMax, national));
  const diffs = rows.map((r) => { const e = est(r.national!); return e === null ? null : r.local! - e; }).filter((d): d is number => d !== null);
  const exact = diffs.filter((d) => d === 0).length;
  const one = diffs.filter((d) => Math.abs(d) === 1).length;
  const more = diffs.filter((d) => Math.abs(d) > 1).length;
  const wrong580 = seoulMax === null ? [] : rows.map((r) => Math.abs(Math.round((seoulMax * Math.min(r.national!, 580)) / 580) - r.local!));
  const wrongMax = wrong580.length ? Math.max(...wrong580) : 0;
  const conv = rows.filter((r) => r.conversionNational !== null && r.conversionNational !== undefined);
  const convOk = conv.filter((r) => r.conversionNational === passengerConversion(r.national!)).length;
  // 국비 구간 전체를 보여 주도록 서로 다른 국비 값에서 고르게 10행
  const byNational = [...new Map(rows.filter((r) => !/단종/.test(r.model)).map((r) => [r.national!, r])).values()].sort((a, b) => b.national! - a.national!);
  const step = Math.max(1, Math.floor(byNational.length / 10));
  const sample = byNational.filter((_, i) => i % step === 0).slice(0, 10);
  const table = sample
    .map((r) => {
      const e = est(r.national!);
      return `<tr><td>${r.maker} ${r.model}</td><td>${n(r.national!)}</td><td>${n(r.local!)}</td><td>${e === null ? "-" : n(e)}</td><td>${e === null ? "-" : (r.local! - e > 0 ? "+" : "") + (r.local! - e)}</td><td>${r.conversionNational ?? "-"}</td></tr>`;
    })
    .join("\n");

  return {
    slug: "national-local-subsidy-proportion-check",
    title: `국비와 지방비는 비례할까: 서울 수집값 ${rows.length}행으로 확인한 이 사이트의 차종별 지방비 추정식`,
    description:
      "이 사이트는 차종별 지방비를 '지역 최대 지방비 × 국비 ÷ 최고 국비'로 추정합니다. 누리집 서울 차종·모델 표 수집값 전체와 대조한 결과, 어떤 분모를 써야 맞는지, 전환지원 국비 계산식이 맞는지, 다른 지역에 쓸 때 무엇을 조심해야 하는지 정리했습니다.",
    category: "기본",
    published: "2026-12-18",
    updated: "2026-12-18",
    keywords: ["전기차 지방비 계산", "지방비 국비 비례", "전기차 보조금 계산 방법", "차종별 지방비"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 차종·모델 보조금", url: EV_PORTAL.localPrice },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>지역 페이지와 <a href="/calculator">보조금 계산기</a>의 차종별 지방비는 수집값이 아니라 추정치입니다. 누리집이 지역마다 '지방비 최대' 한 값만 크게 보여 주기 때문에, 이 사이트는 차종 지방비를 <strong>지역 최대 지방비 × 차종 국비 ÷ ${n(LOCAL_REF_NATIONAL)}</strong>으로 계산합니다. ${n(LOCAL_REF_NATIONAL)}은 수집 목록에서 가장 높은 국비이고, 지역 '지방비 최대'가 바로 이 차종 행의 값입니다. 이 글은 이 식이 실제 수집값과 맞는지 ${CARS_SNAPSHOT.updatedAt} 누리집 ${CARS_SNAPSHOT.region} 차종·모델 표 ${rows.length}행 전체와 대조한 결과입니다.</p>

<h2>1. 서울 ${rows.length}행 대조 결과</h2>
<div class="table-wrap"><table>
<thead><tr><th>비교</th><th>결과</th></tr></thead>
<tbody>
<tr><td>추정식(분모 ${n(LOCAL_REF_NATIONAL)})과 정확히 같은 행</td><td>${exact}행</td></tr>
<tr><td>1만원 차이(반올림 차이)</td><td>${one}행</td></tr>
<tr><td>2만원 이상 차이</td><td>${more}행</td></tr>
<tr><td>분모를 국비 상한 580으로 쓸 때 최대 오차</td><td>${n(wrongMax)}만원</td></tr>
<tr><td>전환지원 국비가 계산식과 같은 행</td><td>${convOk}/${conv.length}행</td></tr>
</tbody>
</table></div>
<p>서울 지방비 최대 ${seoulMax === null ? "-" : n(seoulMax)}만원 기준으로 모든 행이 1만원 안에서 맞았습니다. 1만원 차이는 반올림 방식 차이로 보입니다.${zero ? ` 지방비가 0원으로 표시된 ${zero}행은 새로 등록돼 지방비가 아직 정해지지 않은 모델이라 대조에서 뺐습니다.` : ""} 반대로 국비 상한 580만원을 분모로 쓰면 최대 ${n(wrongMax)}만원까지 어긋나므로, 이 사이트는 580으로 나누지 않습니다. 이 대조는 저장소 테스트로 고정해 두어 사이트를 고칠 때마다 다시 확인합니다.</p>

<h2>2. 국비 구간별 예시</h2>
<p>국비가 높은 차종부터 낮은 차종까지 고르게 고른 ${sample.length}행입니다. 단위는 만원입니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>모델(누리집 표기)</th><th>국비</th><th>서울 지방비(수집)</th><th>비례 추정</th><th>차이</th><th>전환지원 국비</th></tr></thead>
<tbody>
${table}
</tbody>
</table></div>
<p>국비가 절반이면 지방비도 대략 절반입니다. 같은 모델의 트림별 차이는 <a href="/guide/same-model-different-national-subsidy-by-trim">트림별 국비 비교</a>에 있습니다.</p>

<h2>3. 전환지원 국비 계산식</h2>
<p>전환지원 국비는 국비 500만원 이상 차종에서 100만원, 그 미만은 100 × 국비 ÷ 500을 반올림한 금액입니다. 서울 표의 전환지원 열 ${conv.length}행 가운데 ${convOk}행이 이 식과 같았습니다. 자격(본인 명의로 3년 이상 보유한 내연기관차 처분, 하이브리드 제외, 가족 거래 제한)은 <a href="/guide/conversion-incentive-100">전환지원금 조건</a>에서 확인하세요.</p>

<h2>4. 다른 지역에 쓸 때 주의할 점</h2>
<ul>
<li><strong>검증한 것은 서울뿐입니다.</strong> 다른 지역은 차종별 표를 수집하지 않아 같은 방식이라고 확인하지 못했습니다. 화면에는 항상 "비례 추정"으로 표시합니다.</li>
<li>지자체가 지방비를 정액으로 주거나 비례 방식을 다르게 적용하면 추정과 달라집니다.</li>
<li>지자체 추가 인센티브(다자녀·청년 등)는 이 식에 들어 있지 않습니다(<a href="/guide/local-extra-incentives">지자체 추가 인센티브</a>).</li>
<li>계약 전에는 거주지 공고문 금액표에서 같은 차종 행을 찾아 대조하세요(<a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>).</li>
</ul>

<h2>5. 이 사이트에서 이 식이 쓰이는 곳</h2>
<p>지역 페이지 상단의 '합산 예상'은 ${TOP_CAR_LABEL}에 이 식으로 구한 지방비를 더한 값입니다. 예전처럼 '지방비 최대 + 국비 상한'을 더하면 서로 다른 차종의 금액을 섞게 되어 실제보다 크게 나오므로 쓰지 않습니다. 지역 페이지의 차종별 표와 계산기의 지방비도 같은 식을 쓰며, 서울은 수집값과 일치하고 다른 지역은 추정이라는 안내를 함께 붙입니다. 지역 최대 지방비 자체는 누리집 수집값이고, 수집에 실패한 지역은 수기 자료의 기준일을 따로 표시합니다. 지역별 금액 분포는 <a href="/guide/local-subsidy-distribution-by-district">전국 지방비 분포</a>에서 볼 수 있습니다.</p>
`,
    faq: [
      { q: "계산기의 지방비가 공고문과 다르면 어느 쪽이 맞나요?", a: "공고문이 기준입니다. 계산기 지방비는 지역 최대 지방비에 국비 비율을 곱한 추정이라, 서울 외 지역에서는 공고 표와 다를 수 있습니다." },
      { q: "왜 국비 상한 580만원이 아니라 다른 값으로 나누나요?", a: `지역 '지방비 최대'는 수집 목록에서 국비가 가장 높은 차종(${n(LOCAL_REF_NATIONAL)}만원) 행의 값이기 때문입니다. 서울 수집값과 대조하면 이 값으로 나눌 때 모든 행이 1만원 안에서 맞고, 580으로 나누면 최대 ${n(wrongMax)}만원까지 어긋납니다.` },
    ],
  };
}

/**
 * 전환지원 국비 차등 글: 구간별 트림 수·제작사별 범위·차종 페이지 표는 빌드 시 cars.json 에서 계산한다.
 * 전환지원 국비는 수집값(conversionNational)이 있으면 그 값, 없으면 passengerConversion(국비). 단종 표시 행은 뺀다.
 */
function buildConversionShortfallGuide(): Guide {
  const rows = CARS_SNAPSHOT.rows.filter((r) => r.national !== null && !/단종/.test(r.model));
  const nat = (r: (typeof rows)[number]) => r.national as number;
  const conv = (r: (typeof rows)[number]) => r.conversionNational ?? passengerConversion(nat(r));
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const clean = (m: string) => esc(m.replace(/\(\s*[\d,]+\s*만원\s*\)/g, "").replace(/\s+/g, " ").trim());
  const w = (v: number) => `${v.toLocaleString("ko-KR")}만원`;
  const pct = (a: number, b: number) => Math.round((a / Math.max(b, 1)) * 100);
  const med = (v: number[]) => {
    const s = [...v].sort((a, b) => a - b);
    return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : Math.round((s[s.length / 2 - 1] + s[s.length / 2]) / 2)) : 0;
  };
  const isDom = (m: string) => DOMESTIC_MAKERS.includes(m);
  const under = rows.filter((r) => conv(r) < 100);
  const below500 = rows.filter((r) => nat(r) < 500);
  const roundedUp = below500.filter((r) => conv(r) >= 100);
  const collected = rows.filter((r) => r.conversionNational !== null && r.conversionNational !== undefined);
  const formulaOk = collected.filter((r) => r.conversionNational === passengerConversion(nat(r))).length;
  const discontinued = CARS_SNAPSHOT.rows.length - CARS_SNAPSHOT.rows.filter((r) => !/단종/.test(r.model)).length;

  const buckets: { label: string; f: (v: number) => boolean }[] = [
    { label: "100만원(전액)", f: (v) => v >= 100 },
    { label: "80~99만원", f: (v) => v >= 80 && v < 100 },
    { label: "60~79만원", f: (v) => v >= 60 && v < 80 },
    { label: "40~59만원", f: (v) => v >= 40 && v < 60 },
    { label: "40만원 미만", f: (v) => v < 40 },
  ];
  const bucketTable = buckets
    .map((b) => {
      const d = rows.filter((r) => isDom(r.maker) && b.f(conv(r))).length;
      const i = rows.filter((r) => !isDom(r.maker) && b.f(conv(r))).length;
      return `<tr><td>${b.label}</td><td>${d}</td><td>${i}</td><td>${d + i}</td></tr>`;
    })
    .join("\n");
  const domRows = rows.filter((r) => isDom(r.maker));
  const impRows = rows.filter((r) => !isDom(r.maker));
  const domUnder = domRows.filter((r) => conv(r) < 100).length;
  const impUnder = impRows.filter((r) => conv(r) < 100).length;
  const lowest = [...under].sort((a, b) => conv(a) - conv(b) || nat(a) - nat(b)).slice(0, 3);
  const highestUnder = [...under].sort((a, b) => conv(b) - conv(a))[0];

  const makers = [...new Set(rows.map((r) => r.maker))]
    .map((m) => {
      const rs = rows.filter((r) => r.maker === m);
      const us = rs.filter((r) => conv(r) < 100);
      return { m, total: rs.length, us, min: us.length ? Math.min(...us.map(conv)) : 0, max: us.length ? Math.max(...us.map(conv)) : 0 };
    })
    .sort((a, b) => b.us.length / b.total - a.us.length / a.total || b.us.length - a.us.length);
  const makerTable = makers
    .map((x) => `<tr><td>${esc(x.m)}</td><td>${x.total}</td><td>${x.us.length}</td><td>${x.us.length ? (x.min === x.max ? w(x.min) : `${w(x.min)} ~ ${w(x.max)}`) : "-"}</td></tr>`)
    .join("\n");
  const allUnderMakers = makers.filter((x) => x.us.length === x.total).map((x) => esc(x.m));

  // 이 사이트 차종 페이지: 단종 표시가 없는 수집 행과 연결된 차종만
  const siteCars = CARS.filter((c) => c.national !== null && c.evModels?.some((m) => rows.some((r) => r.model === m)))
    .map((c) => ({ c, n: c.national as number, cv: passengerConversion(c.national as number) }))
    .sort((a, b) => b.n - a.n);
  const carTable = siteCars
    .map((x) => `<tr><td><a href="/car/${x.c.slug}">${esc(carName(x.c))}</a></td><td>${w(x.n)}</td><td>${w(x.cv)}</td><td>${w(x.n + x.cv)}</td></tr>`)
    .join("\n");
  const skippedCars = CARS.filter((c) => c.national !== null && !siteCars.some((x) => x.c.slug === c.slug)).map((c) => esc(carName(c)));
  const top = siteCars[0];
  const low = siteCars[siteCars.length - 1];

  return {
    slug: "conversion-subsidy-under-100-by-model",
    title: `전환지원 국비가 100만원보다 적은 차종: 국비 500만원 미만 ${under.length}개 트림과 차등 계산`,
    description: `내연기관차를 처분하고 전기차를 사면 받는 전환지원 국비는 최대 100만원이지만, 국비 500만원 미만 트림은 국비에 비례해 줄어듭니다. 무공해차 통합누리집 서울 차종·모델 표 수집값으로 전환지원 국비가 100만원보다 적은 ${under.length}개 트림의 구간별 분포, 제작·수입사별 범위, 계산식과 반올림 경계를 정리했습니다.`,
    category: "차종",
    published: "2026-12-22",
    updated: "2026-12-22",
    keywords: ["전환지원금 차등", "전환지원금 100만원 미만", "전기차 전환지원 국비 차종별", "국비 500만원 미만 전기차"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 차종·모델 보조금", url: EV_PORTAL.localPrice },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>전환지원 국비는 3년 이상 보유한 내연기관차를 처분하고 전기차를 사는 사람에게 국비를 더 주는 항목입니다. 흔히 "100만원"으로 알려져 있지만 정확히는 <strong>최대 100만원</strong>이고, 차종 국비가 500만원보다 적으면 그 비율만큼 줄어듭니다. 이 글은 ${CARS_SNAPSHOT.updatedAt} 무공해차 통합누리집 ${CARS_SNAPSHOT.region} 차종·모델 표 수집값(승용 ${rows.length}개 트림, 단종 표시 행 ${discontinued}개 제외)으로 전환지원 국비가 100만원에 못 미치는 트림을 정리했습니다. 해당 트림은 ${under.length}개로 전체의 ${pct(under.length, rows.length)}%입니다. 처분 차량 요건은 <a href="/guide/conversion-incentive-100">전환지원금 조건</a>에 따로 정리했습니다.</p>

<h2>1. 계산식과 반올림 경계</h2>
<p>지침에서 승용 전환지원 국비는 국비 500만원 이상이면 100만원이고, 그 미만이면 국비에 비례해 줄어듭니다. 누리집 표의 금액은 <strong>100만원 × 국비 ÷ 500</strong>을 만원 단위로 반올림한 값과 같습니다. 국비의 5분의 1이므로 국비가 5만원 낮으면 전환지원은 대략 1만원 낮아집니다. 예를 들어 국비 400만원이면 80만원, 250만원이면 50만원입니다.</p>
<p>반올림 때문에 국비가 500만원에 조금 못 미쳐도 100만원이 되는 경우가 있습니다.${roundedUp.length ? ` 이번 수집값에서 ${roundedUp.map((r) => `${esc(r.maker)} ${clean(r.model)}`).join(", ")} 트림은 국비가 ${roundedUp.map((r) => w(nat(r))).join("·")}으로 500만원 미만이지만 누리집 표의 전환지원 국비는 ${w(conv(roundedUp[0]))}입니다.` : " 이번 수집값에는 이 경계에 걸린 트림이 없습니다."} 그래서 "국비 500만원 미만 트림"(${below500.length}개)과 "전환지원 100만원 미만 트림"(${under.length}개)의 수가 다릅니다. 누리집 표에 전환지원 열이 있는 ${collected.length}개 트림 가운데 ${formulaOk}개가 이 계산식과 같았습니다. 지방비 비례식과 함께 대조한 결과는 <a href="/guide/national-local-subsidy-proportion-check">국비·지방비 비례 확인</a>에 있습니다.</p>

<h2>2. 전환지원 국비 구간별 트림 수</h2>
<div class="table-wrap"><table>
<thead><tr><th>전환지원 국비</th><th>국산 트림</th><th>수입 트림</th><th>합계</th></tr></thead>
<tbody>
${bucketTable}
</tbody>
</table></div>
<p>국산 트림은 ${domRows.length}개 중 ${domUnder}개(${pct(domUnder, domRows.length)}%), 수입 트림은 ${impRows.length}개 중 ${impUnder}개(${pct(impUnder, impRows.length)}%)가 100만원 미만입니다. 100만원 미만 트림의 전환지원 국비 중간값은 ${w(med(under.map(conv)))}입니다. 가장 낮은 트림은 ${lowest.map((r) => `${esc(r.maker)} ${clean(r.model)}(국비 ${w(nat(r))}, 전환지원 ${w(conv(r))})`).join(", ")}이고, 100만원에 가장 가까운 트림은 ${highestUnder ? `${esc(highestUnder.maker)} ${clean(highestUnder.model)}(${w(conv(highestUnder))})` : "-"}입니다.</p>

<h2>3. 제작·수입사별 범위</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>제작·수입사</th><th>트림</th><th>100만원 미만 트림</th><th>전환지원 국비 범위(미만 트림)</th></tr></thead>
<tbody>
${makerTable}
</tbody>
</table></div>
<p>${allUnderMakers.length ? `${allUnderMakers.join("·")}의 수집 트림은 모두 전환지원 국비가 100만원 미만입니다. ` : ""}같은 제작사 안에서도 트림에 따라 금액이 달라지므로, 계약할 트림 이름으로 확인해야 합니다. 같은 모델 안에서 국비가 갈리는 이유는 <a href="/guide/same-model-different-national-subsidy-by-trim">트림별 국비 차이</a>, 수입 브랜드별 국비 분포는 <a href="/guide/imported-ev-national-subsidy-by-brand">수입 전기차 국비</a>에서 볼 수 있습니다.</p>

<h2>4. 이 사이트 차종 페이지 기준 국비와 전환지원</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>차종</th><th>국비</th><th>전환지원 국비</th><th>국비+전환지원</th></tr></thead>
<tbody>
${carTable}
</tbody>
</table></div>
<p>차종 페이지에 연결된 대표 트림 기준이며 지방비는 넣지 않았습니다.${skippedCars.length ? ` 단종 표시 행만 연결된 차종은 표에서 뺐습니다(${skippedCars.join("·")}).` : ""} ${top && low && top !== low ? `국비 최고 차종(${esc(carName(top.c))})과 최저 차종(${esc(carName(low.c))})의 국비 차이는 ${w(top.n - low.n)}이고, 전환지원까지 더하면 ${w(top.n + top.cv - low.n - low.cv)}으로 벌어집니다. 서울 표에서는 지방비도 국비에 비례해 정해져 차이가 한 번 더 커집니다(다른 지역은 비례 추정이라 공고 표로 확인).` : ""} 전환지원 국비는 국비 항목이라 지역에 따라 달라지지 않지만, 지자체가 따로 주는 전환 인센티브는 공고마다 다릅니다.</p>

<h2>5. 신청 전에 확인할 것</h2>
<ul>
<li>누리집 차종·모델 표에서 계약할 트림 행의 '전환지원' 열 금액</li>
<li>처분 차량이 본인 명의로 최초등록 후 3년 이상 지났고 3년 이상 보유한 내연기관차인지(하이브리드 제외, 가족 간 거래 제한)</li>
<li>옵션·트림을 바꿔 국비가 달라지면 전환지원 국비도 다시 계산되는지</li>
<li>지자체 자체 전환 인센티브가 있는지, 있다면 금액과 서류는 거주지 공고로 확인</li>
<li>예상 총액은 <a href="/calculator">보조금 계산기</a>에서 '내연기관차 처분'을 켜고 트림 국비로 계산</li>
</ul>
`,
    faq: [
      { q: "국비가 499만원인데 전환지원은 100만원인가요?", a: "100만원 × 국비 ÷ 500을 만원 단위로 반올림하면 99.8만원이 100만원이 됩니다. 실제 지급액은 누리집 차종·모델 표의 전환지원 열과 공고로 확인하세요." },
      { q: "수입 전기차도 전환지원금을 받을 수 있나요?", a: `국비가 있는 트림이면 처분 요건을 갖췄을 때 받을 수 있습니다. 다만 수집값에서 수입 트림 ${impRows.length}개 중 ${impUnder}개는 국비가 낮아 전환지원 국비가 100만원보다 적습니다.` },
      { q: "전환지원 국비가 적게 나오면 지자체가 채워 주나요?", a: "국비 전환지원은 지침의 계산식대로 차등됩니다. 지자체가 별도로 전환 인센티브를 주는지는 지역마다 달라 거주지 공고에서 확인해야 합니다." },
    ],
  };
}

/**
 * 출고 속도 글: 최근 28일 출고 증가, 주간 전국 출고 증가 합계, 4주 구간 비교, 증가 구간 분포는
 * 빌드 시 remain-history.json·remain.json 에서 계산한다. 늘거나 줄어든 이유는 해석하지 않는다.
 */
function buildReleasePaceGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const at = formatFetchedAt(snap.fetchedAt);
  const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;
  const add = (d: string, k: number) => new Date(Date.parse(d) + k * 86400000).toISOString().slice(0, 10);
  const n = (v: number | null) => (v === null ? "-" : v.toLocaleString("ko-KR"));
  const regions = passengerRows(snap.rows)
    .map((r) => ({ r, pts: historyFor(r) }))
    .map((x) => ({ ...x, f: historyFacts(x.pts) }))
    .filter((x): x is { r: RemainRow; pts: ReturnType<typeof historyFor>; f: NonNullable<ReturnType<typeof historyFacts>> } => x.f !== null);
  const total = regions.length;
  const start = regions.map((x) => x.f.first.date).sort()[0] ?? "";
  const last = regions.map((x) => x.f.last.date).sort().at(-1) ?? "";
  const win = regions[0]?.f.window28 ?? 28;
  const delta = (a: string, b: string) => {
    let sum = 0, active = 0, closed = 0;
    for (const x of regions) {
      const p = valueAt(x.pts, a), q = valueAt(x.pts, b);
      if (q?.closed) closed++;
      if (p?.released != null && q?.released != null) {
        const d = q.released - p.released;
        sum += d;
        if (d > 0) active++;
      }
    }
    return { sum, active, closed };
  };
  // 주간 표: 마지막 수집일부터 7일씩 거슬러, 관측 시작일 이후 구간만
  const weeks: { from: string; to: string; sum: number; active: number; closed: number }[] = [];
  for (let to = last; add(to, -7) >= start; to = add(to, -7)) weeks.unshift({ from: add(to, -7), to, ...delta(add(to, -7), to) });
  const weekRows = weeks.slice(-12);
  const peak = [...weeks].sort((a, b) => b.sum - a.sum)[0];
  const windows = [2, 1, 0].map((k) => add(last, -28 * k)).filter((end) => add(end, -28) >= start).map((end) => ({ from: add(end, -28), to: end, ...delta(add(end, -28), end) }));
  const pace = regions.filter((x) => x.f.released28 !== null);
  const sorted = [...pace].sort((a, b) => b.f.released28! - a.f.released28!);
  const top = sorted.filter((x) => x.f.released28! > 0).slice(0, 10);
  const sum28 = pace.reduce((a, x) => a + x.f.released28!, 0);
  const zero = pace.filter((x) => x.f.released28 === 0);
  const zeroClosed = zero.filter((x) => x.f.last.closed).length;
  const over = pace.filter((x) => x.f.last.announced !== null && x.f.last.released !== null && x.f.last.released > x.f.last.announced).length;
  const top1 = top[0];
  const topShare = top1 && sum28 > 0 ? Math.round((top.slice(0, 3).reduce((a, x) => a + x.f.released28!, 0) / sum28) * 100) : null;
  const buckets: [string, (v: number) => boolean][] = [
    ["0대", (v) => v === 0],
    ["1~9대", (v) => v >= 1 && v <= 9],
    ["10~49대", (v) => v >= 10 && v <= 49],
    ["50~99대", (v) => v >= 50 && v <= 99],
    ["100대 이상", (v) => v >= 100],
  ];
  const bucketRows = buckets.map(([label, ok]) => `<tr><td>${label}</td><td>${pace.filter((x) => ok(x.f.released28!)).length}곳</td></tr>`).join("\n");
  const bySido = new Map<string, { count: number; sum: number; active: number }>();
  for (const x of pace) {
    const s = bySido.get(x.r.sido) ?? { count: 0, sum: 0, active: 0 };
    s.count++;
    s.sum += x.f.released28!;
    if (x.f.released28! > 0) s.active++;
    bySido.set(x.r.sido, s);
  }
  const sidoMulti = [...bySido].filter(([, s]) => s.count > 1).sort((a, b) => b[1].sum - a[1].sum);
  const sidoNone = sidoMulti.filter(([, s]) => s.sum === 0).map(([k]) => k);
  const sidoTop = sidoMulti.filter(([, s]) => s.sum > 0).slice(0, 4).map(([k, s]) => `${k} ${s.count}곳 중 ${s.active}곳·합계 ${n(s.sum)}대`);
  const singleTop = top.filter((x) => bySido.get(x.r.sido)?.count === 1).map((x) => x.r.sido);
  const perWeek = (v: number) => (win > 0 ? Math.round((v / win) * 7) : v);
  const weekTable = weekRows.map((w) => `<tr><td>${md(add(w.from, 1))}~${md(w.to)}</td><td>${n(w.sum)}대</td><td>${w.active}곳</td><td>${w.closed}곳</td></tr>`).join("\n");
  const topTable = top
    .map((x) => `<tr><td>${x.r.sido} ${regionLink(x.r)}</td><td>${n(x.f.released28)}대</td><td>${n(perWeek(x.f.released28!))}대</td><td>${n(x.f.last.announced)}</td><td>${n(x.f.last.released)}</td><td>${n(x.f.last.remaining)}</td><td>${x.f.last.closed ? "마감 표시" : "마감 표시 없음"}</td></tr>`)
    .join("\n");
  const windowText = windows.map((w) => `${md(add(w.from, 1))}~${md(w.to)} ${n(w.sum)}대(늘어난 공고 ${w.active}곳)`).join(", ");

  return {
    slug: "ev-subsidy-release-pace-last-4-weeks",
    title: "최근 4주 전기차 출고가 많았던 시·군과 적었던 시·군: 누리집 출고 누계로 주간 출고 속도 읽는 법",
    description: `누리집 지급현황의 출고 대수는 누계라서 날짜별 차이를 보면 출고 속도를 알 수 있습니다. ${md(start)}부터 수집한 승용 공고 ${total}곳의 출고 누계로 최근 ${win}일 출고 증가 상위 지역, 주간 전국 출고 증가, 증가 구간 분포를 계산하고 지역 페이지에서 속도를 읽는 법을 정리했습니다. 늘고 준 이유는 해석하지 않습니다.`,
    category: "지역",
    published: "2026-12-25",
    updated: "2026-12-25",
    keywords: ["전기차 출고 현황", "전기차 보조금 출고 대수", "전기차 보조금 지역별 출고", "전기차 출고 속도", "전기차 보조금 지급현황"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>누리집 지급현황 표에서 가장 자주 보는 숫자는 공고·접수·출고잔여지만, 지역마다 보조금이 실제로 얼마나 빠르게 집행되는지는 '출고' 누계가 날짜에 따라 얼마나 늘었는지를 봐야 알 수 있습니다. 이 글은 이 사이트가 ${md(start)}부터 ${md(last)}까지 수집한 승용 공고 ${total}곳의 출고 누계로 그 차이를 계산했습니다. <strong>날짜는 수집한 날이고, 출고가 늘거나 줄어든 이유는 수집값으로 알 수 없어 적지 않았습니다.</strong></p>

<h2>1. 이 글에서 말하는 '출고 속도'</h2>
<p>출고는 보조금 지원 대상으로 차량이 출고된 누계 대수입니다. 어떤 기간의 출고 속도는 기간 끝날의 출고 누계에서 시작날의 누계를 뺀 값으로 계산합니다. 이력은 값이 바뀐 날만 저장돼 있어, 어떤 날의 값은 그날 이전 마지막 수집값입니다. 수집 시각은 지자체 처리 시각이 아니므로 하루 이틀 차이는 수집 시점 때문에 생길 수 있습니다.</p>
<p>적지 않은 공고는 출고 누계가 공고 대수보다 크게 표시됩니다(이번 수집 ${over}곳). 누리집 표시 방식 차이로 보이며 이 글은 이를 고치지 않고 누계 차이만 씁니다. 출고율 순위는 이런 행을 빼고 계산한 <a href="/guide/ev-subsidy-sold-out-region-types">잔여 물량이 먼저 0이 된 지역 유형</a>을 함께 보세요.</p>

<h2>2. 전국 주간 출고 증가</h2>
<p>아래 표는 승용 공고 ${total}곳의 출고 누계 증가를 7일 단위로 더한 값입니다. '늘어난 공고'는 그 주에 출고 누계가 1대 이상 늘어난 공고 수, '마감 표시'는 주 마지막 날 신청마감 표시가 있던 공고 수입니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>기간</th><th>출고 증가 합계</th><th>늘어난 공고</th><th>마감 표시</th></tr></thead>
<tbody>
${weekTable}
</tbody>
</table></div>
<p>관측 기간에 주간 합계가 가장 컸던 주는 ${peak ? `${md(add(peak.from, 1))}~${md(peak.to)}(${n(peak.sum)}대)` : "-"}입니다. 28일 단위로 묶으면 ${windowText}입니다. 이 값은 집행된 결과를 더한 것이며, 남은 물량이나 앞으로의 속도를 뜻하지 않습니다.</p>

<h2>3. 최근 ${win}일 출고가 많았던 곳</h2>
<p>${at} 기준 최근 ${win}일 동안 출고 누계가 늘어난 공고는 ${pace.length - zero.length}곳, 증가 합계는 ${n(sum28)}대입니다.${topShare !== null ? ` 상위 3곳이 합계의 ${topShare}%를 차지합니다.` : ""}</p>
${top.length ? `<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>${win}일 출고 증가</th><th>주당 환산</th><th>공고</th><th>출고 누계</th><th>출고잔여</th><th>지금</th></tr></thead>
<tbody>
${topTable}
</tbody>
</table></div>` : "<p>최근 출고 누계가 늘어난 승용 공고가 없습니다.</p>"}
<p>${singleTop.length ? `표의 ${singleTop.join("·")}처럼 시·도 전체가 한 공고인 곳은 공고 규모가 커서 증가 대수도 커지기 쉽습니다. ` : ""}규모가 다른 지역끼리 비교할 때는 증가 대수만 보지 말고 공고·출고잔여와 함께 읽으세요.</p>

<h2>4. 출고가 늘지 않은 곳과 시·도별 분포</h2>
<div class="table-wrap"><table>
<thead><tr><th>최근 ${win}일 출고 증가</th><th>공고 수</th></tr></thead>
<tbody>
${bucketRows}
</tbody>
</table></div>
<p>최근 ${win}일 출고가 늘지 않은 공고는 ${zero.length}곳이고 그중 ${zeroClosed}곳은 지금 신청마감 표시가 있습니다. 시·군별로 공고하는 시·도 중 증가가 있었던 곳은 ${sidoTop.join(", ") || "없음"}입니다.${sidoNone.length ? ` ${sidoNone.join("·")}은 최근 ${win}일 동안 모든 공고의 출고 누계가 그대로였습니다.` : ""} 출고가 멈춰 보여도 이미 선정된 차량의 출고나 다음 공고 일정은 지자체 공고 확인이 필요합니다.</p>

<h2>5. 지역 페이지에서 출고 속도 읽는 법</h2>
<ul>
<li>시·군 페이지의 '보조금 물량 흐름'에 최근 28일 출고 증가, 주당 환산, 같은 시·도 안 순위와 주간 접수·출고 표가 있습니다.</li>
<li>출고 증가가 크고 출고잔여가 적은 곳은 대리점과 접수·출고 일정을 먼저 맞추세요. 잔여 읽는 법은 <a href="/guide/how-to-check-remaining-quota">잔여 물량 확인법</a>에 있습니다.</li>
<li>출고가 멈추고 마감 표시가 붙은 곳은 추가 공고가 있어야 다시 접수됩니다. 마감 뒤 다시 열린 이력은 <a href="/guide/ev-subsidy-reopened-regions-history">마감·재개 이력 읽기</a>에 정리했습니다.</li>
<li>이 사이트는 다음 주 출고량이나 소진일을 예측하지 않습니다. 계약 전에는 <a href="${EV_PORTAL.remain}" target="_blank" rel="noopener noreferrer">누리집 원표</a>와 공고문을 함께 확인하세요.</li>
</ul>
`,
    faq: [
      { q: "출고가 많이 늘어난 지역은 보조금을 받기 쉬운 곳인가요?", a: "그렇게 단정할 수 없습니다. 출고 증가는 이미 선정된 차량이 출고된 결과이고, 공고 규모가 큰 지역일수록 커집니다. 신규 접수 가능 여부는 공고문과 출고잔여, 마감 표시로 따로 확인하세요." },
      { q: "출고 증가가 0이면 그 지역 접수가 끝났다는 뜻인가요?", a: "출고 누계가 멈췄다는 뜻일 뿐입니다. 마감 표시와 잔여, 추가 공고 여부는 지자체 공고 확인이 필요합니다. 마감 표시는 풀렸다가 다시 붙기도 합니다." },
      { q: "표의 출고 대수가 공고 대수보다 큰 지역이 있습니다.", a: "누리집 표시 방식 차이로 출고 누계가 공고 대수보다 크게 표시되는 공고가 있습니다. 이 글은 누계의 날짜별 차이만 계산하며, 정확한 집행 현황은 해당 지자체에 문의하세요." },
    ],
  };
}

/**
 * 공고 대수 증감 글: 첫 수집일과 마지막 수집일의 공고 칸 값, 늘어난 날, 시·도별 합계는 빌드 시 remain-history.json 에서 계산한다.
 * 늘어난 이유(추경·재공고·차수 전환 등)는 수집값에 없으므로 해석하지 않는다.
 */
function buildQuotaIncreaseGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const at = formatFetchedAt(snap.fetchedAt);
  const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;
  const n = (v: number | null) => (v === null ? "-" : v.toLocaleString("ko-KR"));
  const signed = (v: number) => `${v > 0 ? "+" : ""}${v.toLocaleString("ko-KR")}`;
  const regions = passengerRows(snap.rows)
    .map((r) => ({ r, f: historyFacts(historyFor(r)) }))
    .filter((x): x is { r: RemainRow; f: NonNullable<ReturnType<typeof historyFacts>> } => x.f !== null && x.f.first.announced !== null && x.f.last.announced !== null)
    .map((x) => {
      const up = x.f.quotaChanges.filter((c) => (c.to ?? 0) > (c.from ?? 0));
      const down = x.f.quotaChanges.filter((c) => (c.to ?? 0) < (c.from ?? 0));
      const dip = down.some((d) => up.some((u) => u.date > d.date));
      return { ...x, a0: x.f.first.announced!, a1: x.f.last.announced!, net: x.f.last.announced! - x.f.first.announced!, up, down, dip };
    });
  const total = regions.length;
  const start = regions.map((x) => x.f.first.date).sort()[0] ?? "";
  const last = regions.map((x) => x.f.last.date).sort().at(-1) ?? "";
  const netUp = regions.filter((x) => x.net > 0);
  const netDown = regions.filter((x) => x.net < 0);
  const anyUp = regions.filter((x) => x.up.length > 0);
  const upEvents = regions.reduce((a, x) => a + x.up.length, 0);
  const upWithRound = regions.reduce((a, x) => a + x.up.filter((c) => c.roundsTo !== c.roundsFrom).length, 0);
  const downEvents = regions.reduce((a, x) => a + x.down.length, 0);
  const dips = regions.filter((x) => x.dip).length;
  const sum0 = regions.reduce((a, x) => a + x.a0, 0);
  const sum1 = regions.reduce((a, x) => a + x.a1, 0);

  const top = [...netUp].sort((a, b) => b.net - a.net).slice(0, 10);
  const upDates = (x: (typeof regions)[number]) =>
    x.up.slice(0, 3).map((c) => `${md(c.date)}${c.roundsTo !== c.roundsFrom ? `(차수 ${c.roundsFrom}→${c.roundsTo})` : ""}`).join(", ") + (x.up.length > 3 ? ` 외 ${x.up.length - 3}번` : "");
  const topTable = top
    .map((x) => `<tr><td>${x.r.sido} ${regionLink(x.r)}</td><td>${n(x.a0)}</td><td>${n(x.a1)}</td><td>${signed(x.net)}대</td><td>${x.a0 > 0 ? `${signed(Math.round((x.net / x.a0) * 100))}%` : "-"}</td><td>${upDates(x)}</td><td>${x.f.last.closed ? "마감 표시" : "마감 표시 없음"}</td></tr>`)
    .join("\n");
  const pctTop = netUp
    .filter((x) => x.a0 >= 100)
    .sort((a, b) => b.net / b.a0 - a.net / a.a0)
    .slice(0, 3)
    .map((x) => `${x.r.sido} ${regionLink(x.r)}(${n(x.a0)}→${n(x.a1)}대, ${signed(Math.round((x.net / x.a0) * 100))}%)`);

  const bySido = new Map<string, { count: number; s0: number; s1: number; up: number; down: number }>();
  for (const x of regions) {
    const s = bySido.get(x.r.sido) ?? { count: 0, s0: 0, s1: 0, up: 0, down: 0 };
    s.count++;
    s.s0 += x.a0;
    s.s1 += x.a1;
    if (x.net > 0) s.up++;
    if (x.net < 0) s.down++;
    bySido.set(x.r.sido, s);
  }
  const sidoRows = [...bySido].sort((a, b) => b[1].s1 - b[1].s0 - (a[1].s1 - a[1].s0));
  const sidoTable = sidoRows
    .map(([k, s]) => `<tr><td>${k}</td><td>${s.count}</td><td>${n(s.s0)}</td><td>${n(s.s1)}</td><td>${signed(s.s1 - s.s0)}</td><td>${s.up}곳</td><td>${s.down}곳</td></tr>`)
    .join("\n");
  const sidoSame = sidoRows.filter(([, s]) => s.s1 === s.s0).map(([k]) => k);
  const single = top.filter((x) => bySido.get(x.r.sido)?.count === 1).map((x) => x.r.sido);
  const worst = [...netDown].sort((a, b) => a.net - b.net)[0];
  const worstSido = worst ? bySido.get(worst.r.sido) : undefined;
  const worstSidoNet = worstSido ? worstSido.s1 - worstSido.s0 : 0;
  const closedTop = top.filter((x) => x.f.last.closed).length;

  return {
    slug: "ev-subsidy-quota-increase-by-region",
    title: "전기차 보조금 공고 대수가 가장 많이 늘어난 지역: 수집 기간 공고 물량 증감 비교",
    description: `누리집 지급현황의 공고 대수는 추가 공고 등으로 바뀝니다. ${md(start)}부터 ${md(last)}까지 수집한 승용 공고 ${total}곳의 공고 칸 값으로 공고 대수가 가장 많이 늘어난 지역, 늘어난 날과 공고 차수 변화, 시·도별 증감 합계를 정리했습니다. 늘고 준 이유는 해석하지 않습니다.`,
    category: "지역",
    published: "2026-12-29",
    updated: "2026-12-29",
    keywords: ["전기차 보조금 추가 공고", "전기차 보조금 추경", "전기차 보조금 공고 물량", "지역별 전기차 보조금 물량", "전기차 보조금 공고 대수"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>하반기에 "추경으로 물량이 늘었다"는 말을 자주 듣지만, 지역마다 얼마나 늘었는지는 누리집 지급현황 표의 '공고' 칸을 날짜별로 비교해야 알 수 있습니다. 이 글은 이 사이트가 ${md(start)}부터 ${md(last)}까지 수집한 승용 공고 ${total}곳의 공고 칸 값을 첫 수집일과 마지막 수집일로 비교했습니다. <strong>날짜는 수집한 날이고, 늘어난 이유가 추경인지 취소분 재공고인지 차수 전환인지는 수집값에 없어 적지 않았습니다.</strong></p>

<h2>1. 전국 요약</h2>
<p>공고 칸 합계는 첫 수집일 ${n(sum0)}대, 지금 ${n(sum1)}대(${signed(sum1 - sum0)}대)입니다. 첫 수집일보다 늘어난 공고는 ${netUp.length}곳, 줄어든 공고는 ${netDown.length}곳, 같은 공고는 ${total - netUp.length - netDown.length}곳입니다. 관측 기간에 공고 칸이 한 번이라도 늘어난 곳은 ${anyUp.length}곳, 늘어난 표시는 모두 ${upEvents}번이고 그중 ${upWithRound}번은 같은 날 공고 차수도 바뀌었습니다. 공고 칸이 공고 전체의 누적 물량인지 이번 차수 물량인지는 공고마다 달라, 정확한 뜻은 <a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>을 참고해 해당 공고문에서 확인하세요.</p>

<h2>2. 공고 대수가 가장 많이 늘어난 ${top.length}곳</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>${md(start)} 공고</th><th>지금 공고</th><th>증감</th><th>증감률</th><th>늘어난 날</th><th>지금</th></tr></thead>
<tbody>
${topTable}
</tbody>
</table></div>
<p>${top.length && closedTop === top.length ? `${top.length}곳 모두 지금은 신청마감 표시가 있습니다. ` : top.length ? `${top.length}곳 중 ${closedTop}곳은 지금 신청마감 표시가 있습니다. ` : ""}${single.length ? `${single.join("·")}처럼 시·도 전체가 한 공고인 곳은 공고 규모가 커서 증가 대수도 크게 나옵니다. ` : ""}첫 수집일 공고가 100대 이상인 곳 가운데 증가율이 높은 곳은 ${pctTop.join(", ") || "없음"}입니다. 늘어난 날 신규 접수가 실제로 열렸는지는 같은 날 마감 표시와 접수 기간을 함께 봐야 합니다(<a href="/guide/ev-subsidy-reopened-regions-history">마감·재개 이력 읽기</a>).</p>

<h2>3. 시·도별 공고 대수 변화</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>시·도</th><th>공고 수</th><th>${md(start)} 합계</th><th>지금 합계</th><th>증감</th><th>늘어난 곳</th><th>줄어든 곳</th></tr></thead>
<tbody>
${sidoTable}
</tbody>
</table></div>
<p>시·도 합계는 그 시·도 승용 공고의 공고 칸을 더한 값입니다.${sidoSame.length ? ` ${sidoSame.join("·")}의 합계는 관측 기간 내내 같았습니다.` : ""}${worst && worstSidoNet < 0 && Math.abs(worst.net) >= Math.abs(worstSidoNet) / 2 ? ` ${worst.r.sido} 합계 감소(${signed(worstSidoNet)}대)에는 ${worst.r.region} 한 곳의 표시 변화(${signed(worst.net)}대)가 포함돼 있습니다(4절).` : ""} 공고 방식(시·도 단일 공고와 시·군별 공고)의 차이는 <a href="/guide/ev-subsidy-notice-patterns-by-sido">시·도별 공고 패턴</a>에 있습니다.</p>

<h2>4. 공고 칸이 줄어든 곳과 읽을 때 주의할 점</h2>
<p>공고 칸은 늘기만 하지 않습니다. 관측 기간에 줄어든 표시는 ${downEvents}번이고, 첫 수집일보다 줄어든 곳이 ${netDown.length}곳입니다${worst ? `(가장 많이 줄어든 곳은 ${worst.r.sido} ${regionLink(worst.r)} ${n(worst.a0)}→${n(worst.a1)}대)` : ""}.${worst && worst.f.last.released !== null && worst.f.last.released > worst.a1 ? ` 이곳은 지금 출고 누계(${n(worst.f.last.released)}대)가 공고 칸보다 커서, 공고 칸만으로는 전체 물량을 알 수 없는 예입니다.` : ""} 줄었다가 나중에 다시 늘어난 곳도 ${dips}곳 있습니다. 차수가 바뀌며 칸의 기준이 달라지거나 누리집 표시가 정정됐을 수 있지만 수집값만으로는 구분할 수 없습니다. 그래서 이 글의 증감은 '누리집에 표시된 숫자의 변화'로만 읽고, 늘어난 물량이 어떤 접수 대상(일반·우선순위 등)에 배정됐는지는 공고문으로 확인해야 합니다.</p>

<h2>5. 지역 페이지에서 확인하는 법</h2>
<ul>
<li>시·군 페이지의 '보조금 물량 흐름'에 공고 물량이 바뀐 날과 차수, 주간 접수·출고 표가 있습니다.</li>
<li>공고가 늘어난 뒤 출고가 얼마나 빨리 늘었는지는 <a href="/guide/ev-subsidy-release-pace-last-4-weeks">최근 4주 출고 속도</a>와 함께 보세요.</li>
<li>지금 접수가 가능한지는 출고잔여와 마감 표시, 공고문 접수 기간으로 판단합니다(<a href="/guide/how-to-check-remaining-quota">잔여 물량 확인법</a>).</li>
<li>이 사이트는 추가 공고 시점이나 규모를 예측하지 않습니다. ${at} 수집값 기준이며 계약 전에는 <a href="${EV_PORTAL.remain}" target="_blank" rel="noopener noreferrer">누리집 원표</a>와 공고문을 확인하세요.</li>
</ul>
`,
    faq: [
      { q: "공고 대수가 늘었다면 추경이 있었다는 뜻인가요?", a: "그렇게 단정할 수 없습니다. 추경, 취소분 재공고, 차수 전환에 따른 표시 변경 등이 모두 공고 칸을 바꿀 수 있고 수집값에는 이유가 없습니다. 해당 지자체 공고문이나 담당 부서에서 확인하세요." },
      { q: "공고 대수가 늘어난 지역은 지금 신청할 수 있나요?", a: "공고 대수가 늘어도 이미 접수가 채워졌거나 마감 표시가 다시 붙었을 수 있습니다. 출고잔여, 마감 표시, 공고문의 접수 기간을 함께 확인하세요." },
      { q: "공고 대수가 줄어든 지역은 왜 그런가요?", a: "수집값만으로는 이유를 알 수 없습니다. 차수가 바뀌며 표시 기준이 달라졌거나 누리집 표시가 정정됐을 수 있으니 해당 지자체에 문의하세요." },
    ],
  };
}

/**
 * 추경 공고 시점 글: 공고 차수·공고 칸이 바뀐 날의 월별 분포, 지금 차수 구성, 차수 변경 뒤 마감 표시까지 걸린 날은
 * 빌드 시 remain-history.json·remain.json 에서 계산한다. 날짜는 수집일이고, 다음 해 시점은 예측하지 않는다.
 */
function buildRoundTimingGuide(): Guide {
  const snap = remainSnapshot as { fetchedAt: string; rows: RemainRow[] };
  const at = formatFetchedAt(snap.fetchedAt);
  const md = (d: string) => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`;
  const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const n = (v: number | null) => (v === null ? "-" : v.toLocaleString("ko-KR"));
  const regions = passengerRows(snap.rows)
    .map((r) => ({ r, f: historyFacts(historyFor(r)) }))
    .filter((x): x is { r: RemainRow; f: NonNullable<ReturnType<typeof historyFacts>> } => x.f !== null);
  const total = regions.length;
  const start = regions.map((x) => x.f.first.date).sort()[0] ?? "";
  const last = regions.map((x) => x.f.last.date).sort().at(-1) ?? "";
  type Kind = "roundUp" | "amtUp" | "amtDown" | "roundDown";
  const events = regions.flatMap(({ r, f }) =>
    f.quotaChanges.map((c) => ({
      r,
      f,
      ...c,
      kind: (c.roundsTo > c.roundsFrom ? "roundUp" : c.roundsTo < c.roundsFrom ? "roundDown" : (c.to ?? 0) > (c.from ?? 0) ? "amtUp" : "amtDown") as Kind,
    })),
  );
  const months = [...new Set(events.map((e) => e.date.slice(0, 7)))].sort();
  const cnt = (m: string, k: Kind) => events.filter((e) => e.date.startsWith(m) && e.kind === k).length;
  const monthTable = months
    .map((m) => `<tr><td>${m.slice(0, 4)}년 ${Number(m.slice(5, 7))}월</td><td>${cnt(m, "roundUp")}번</td><td>${cnt(m, "amtUp")}번</td><td>${cnt(m, "amtDown")}번</td><td>${cnt(m, "roundDown")}번</td></tr>`)
    .join("\n");
  const ups = events.filter((e) => e.kind === "roundUp");
  const upRegions = new Set(ups.map((e) => `${e.r.sido}|${e.r.region}`)).size;
  const upWithAmt = ups.filter((e) => (e.to ?? 0) > (e.from ?? 0)).length;
  const upSameAmt = ups.filter((e) => e.to === e.from).length;
  const byMonthUp = months.map((m) => ({ m, c: cnt(m, "roundUp") }));
  const peakMonth = [...byMonthUp].sort((a, b) => b.c - a.c)[0];
  const peakShare = peakMonth && ups.length ? Math.round((peakMonth.c / ups.length) * 100) : null;
  const byDay = new Map<string, number>();
  for (const e of ups) byDay.set(e.date, (byDay.get(e.date) ?? 0) + 1);
  const peakDays = [...byDay].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const peakDayMax = peakDays[0]?.[1] ?? 0;
  const peakDayList = peakDays.filter(([, c]) => c === peakDayMax).map(([d]) => md(d));
  const lastUp = [...ups].sort((a, b) => b.date.localeCompare(a.date))[0];
  // 지금 비고의 차수 구성
  const labels = new Map<string, number>();
  for (const { r } of regions) {
    const k = parseRemainNote(r.note).rounds || "표시 없음";
    labels.set(k, (labels.get(k) ?? 0) + 1);
  }
  const labelTable = [...labels]
    .sort((a, b) => b[1] - a[1])
    .map(([k, c]) => `<tr><td>${k}</td><td>${c}곳</td></tr>`)
    .join("\n");
  // 차수 증가 뒤 처음 마감 표시가 붙기까지
  const gaps = ups
    .map((e) => {
      const nx = e.f.closedOn.find((d) => d >= e.date);
      return nx ? days(e.date, nx) : null;
    })
    .filter((g): g is number => g !== null)
    .sort((a, b) => a - b);
  const med = gaps.length ? gaps[Math.floor((gaps.length - 1) / 2)] : null;
  const gapBuckets: [string, (g: number) => boolean][] = [
    ["7일 이내", (g) => g <= 7],
    ["8~14일", (g) => g >= 8 && g <= 14],
    ["15~28일", (g) => g >= 15 && g <= 28],
    ["29일 이상", (g) => g >= 29],
  ];
  const gapText = gapBuckets.map(([l, ok]) => `${l} ${gaps.filter(ok).length}번`).join(", ");
  const roundDist = (pick: (f: NonNullable<ReturnType<typeof historyFacts>>) => number) => {
    const m = new Map<number, number>();
    for (const { f } of regions) m.set(pick(f), (m.get(pick(f)) ?? 0) + 1);
    return [...m].sort((a, b) => a[0] - b[0]).map(([k, c]) => `${k}개 ${c}곳`).join(", ");
  };
  const amtOnly = events.filter((e) => e.kind === "amtUp" || e.kind === "amtDown").length;
  const recent = [...ups].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  const recentTable = recent
    .map((e) => `<tr><td>${e.r.sido} ${regionLink(e.r)}</td><td>${md(e.date)}</td><td>${e.roundsFrom}→${e.roundsTo}</td><td>${n(e.from)}→${n(e.to)}대</td><td>${e.f.last.closed ? "마감 표시" : "마감 표시 없음"}</td></tr>`)
    .join("\n");

  return {
    slug: "ev-subsidy-supplementary-notice-timing-by-month",
    title: "월별로 본 전기차 보조금 추경 공고 시점: 누리집 공고 차수가 바뀐 날의 분포 (2026년 수집분)",
    description: `누리집 지급현황 비고의 '본공고·추경1차·추경2차' 같은 차수 표시가 언제 바뀌었는지 ${start.slice(0, 4)}년 ${md(start)}부터 ${md(last)}까지 승용 공고 ${total}곳의 수집 이력으로 월별 분포를 계산했습니다. 차수와 공고 칸 변화, 지금 차수 구성, 차수가 바뀐 뒤 마감 표시가 붙기까지 걸린 날을 정리했습니다. 다음 해 시점은 예측하지 않습니다.`,
    category: "신청",
    published: "2027-01-01",
    updated: "2027-01-01",
    keywords: ["전기차 보조금 추경", "전기차 보조금 추가 공고 시기", "전기차 보조금 2차 공고", "전기차 보조금 추경 언제", "전기차 보조금 공고 차수"],
    sources: [
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>"추경은 언제 나오나요?"는 보조금이 마감된 지역에서 가장 많이 나오는 질문입니다. 추경 일정은 지자체마다 따로 정해지고 수집값으로 미리 알 수는 없습니다. 대신 이미 지난 시점은 누리집 표시로 확인할 수 있습니다. 이 글은 이 사이트가 ${start.slice(0, 4)}년 ${md(start)}부터 ${md(last)}까지 수집한 승용 공고 ${total}곳의 이력에서 공고 차수와 공고 칸이 바뀐 날을 모았습니다. <strong>날짜는 수집한 날이고 실제 공고일과 다를 수 있습니다. ${md(start)} 이전(상반기) 공고 시점은 이 사이트가 관측하지 못했습니다.</strong></p>

<h2>1. 차수 표시와 이 글의 집계 방법</h2>
<p>누리집 지급현황 비고에는 공고별로 '본공고·추경1차'처럼 지금까지 나온 공고 차수가 적힙니다. 이 사이트는 차수 수나 공고 칸 값이 바뀐 날만 이력으로 남깁니다. 차수 수가 늘어난 날을 '차수 증가', 차수는 그대로인데 공고 칸만 늘거나 준 날을 '공고 칸 증가·감소'로 나눴습니다. 공고문의 항목을 읽는 법은 <a href="/guide/how-to-read-ev-subsidy-notice">공고문 읽는 법</a>에, 지역별 증가 대수는 <a href="/guide/ev-subsidy-quota-increase-by-region">공고 대수가 가장 많이 늘어난 지역</a>에 따로 정리했습니다.</p>

<h2>2. 월별 분포</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>수집 월</th><th>차수 증가</th><th>차수 그대로·공고 칸 증가</th><th>차수 그대로·공고 칸 감소</th><th>차수 감소 표시</th></tr></thead>
<tbody>
${monthTable}
</tbody>
</table></div>
<p>관측 기간의 차수 증가는 ${ups.length}번, ${upRegions}곳에서 기록됐습니다.${peakMonth ? ` 가장 많았던 달은 ${Number(peakMonth.m.slice(5, 7))}월(${peakMonth.c}번, 전체의 ${peakShare}%)이고, 하루에 가장 많이 기록된 날은 ${peakDayList.join("·")}(각 ${peakDayMax}곳)입니다.` : ""}${lastUp ? ` 마지막 차수 증가는 ${md(lastUp.date)} ${lastUp.r.sido} ${lastUp.r.region}입니다.` : ""} 차수 증가 ${ups.length}번 중 ${upWithAmt}번은 공고 칸도 함께 늘었고, ${upSameAmt}번은 공고 칸이 그대로였습니다. 공고 칸 감소 표시는 차수 증가보다 늦은 달에도 이어졌는데, 수집값만으로는 그 이유를 알 수 없습니다.</p>

<h2>3. 지금 공고 차수 구성</h2>
<p>${at} 기준 비고에 적힌 차수 구성별 공고 수입니다. 관측 기간 중 차수가 한 번 이상 늘어난 공고는 ${upRegions}곳, 그대로인 공고는 ${total - upRegions}곳입니다.</p>
<div class="table-wrap"><table>
<thead><tr><th>비고의 차수 표시</th><th>공고 수</th></tr></thead>
<tbody>
${labelTable}
</tbody>
</table></div>
<p>비고의 차수 수별 공고 수는 첫 수집일에 ${roundDist((f) => f.first.rounds)}, 지금은 ${roundDist((f) => f.last.rounds)}입니다. 차수 변화 없이 공고 칸만 바뀐 기록도 ${amtOnly}번 있어, 공고 칸이 움직였다고 모두 새 차수 공고는 아닙니다.</p>
<p>'본공고'만 있는 곳은 수집 기간에 추경 공고가 누리집에 반영되지 않은 곳입니다. 차수 수가 많다고 물량이 많다는 뜻은 아니며, 차수별 물량과 대상은 공고문으로 확인해야 합니다.</p>

<h2>4. 차수가 바뀐 뒤 마감 표시까지</h2>
<p>차수 증가 뒤 같은 공고에 신청마감 표시가 처음 붙기까지 걸린 날을 계산할 수 있는 경우는 ${gaps.length}번입니다.${med !== null ? ` 중간값은 ${med}일이고, ${gapText}입니다.` : ""} 추경 차수가 반영돼도 접수 기간이 짧게 끝나는 공고가 있다는 뜻입니다. 마감 표시는 풀렸다가 다시 붙기도 하니 <a href="/guide/ev-subsidy-reopened-regions-history">마감·재개 이력 읽기</a>를 함께 보세요.</p>
<p>최근 차수가 바뀐 공고는 아래와 같습니다.</p>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>지역</th><th>차수 증가 수집일</th><th>차수 수</th><th>공고 칸</th><th>지금</th></tr></thead>
<tbody>
${recentTable}
</tbody>
</table></div>

<h2>5. 추경 소식을 확인하는 순서</h2>
<ul>
<li>거주지 시·군 페이지의 '보조금 물량 흐름'에서 공고 물량 변경일과 마감·재개 표시일을 확인합니다.</li>
<li>차수 표시가 바뀌었으면 지자체 누리집 공고문에서 그 차수의 접수 기간·대상·물량을 확인합니다. 금액과 일정은 지자체 공고 확인이 원칙입니다.</li>
<li>대리점에 추가 공고 접수 일정과 출고 가능 시점을 함께 묻습니다(<a href="/guide/questions-to-ask-dealer-before-ev-contract">계약 전 대리점 질문</a>).</li>
<li>월별 표의 '차수 감소 표시'는 비고의 차수 수가 줄어든 기록입니다. 수집값만으로는 이유를 알 수 없으니 해당 지자체 공고문과 대조하세요.</li>
<li>이 표의 월별 분포는 2026년 수집분이며 다른 해의 추경 시점을 뜻하지 않습니다. 새해 공고 일정은 정부·지자체 발표를 확인하세요.</li>
</ul>
`,
    faq: [
      { q: "추경은 보통 몇 월에 나오나요?", a: "이 사이트가 관측한 2026년 9월 이후 기록에서는 표처럼 분포했지만, 상반기 기록이 없고 해마다·지역마다 다를 수 있어 일반적인 시기로 볼 수 없습니다. 거주지 지자체 공고를 확인하세요." },
      { q: "차수 표시가 늘었는데 공고 칸이 그대로인 경우는 무엇인가요?", a: "수집값에는 차수 표시만 바뀐 것으로 기록됩니다. 물량을 나눠 다시 공고했는지 등은 수집값으로 알 수 없으니 해당 차수의 공고문을 확인하세요." },
      { q: "표의 날짜가 실제 공고일인가요?", a: "아닙니다. 이 사이트가 누리집 값을 수집해 변화를 기록한 날이라 공고일·접수 시작일과 다를 수 있습니다." },
    ],
  };
}

export const GUIDES_WEEKLY: Guide[] = [
  buildRoundTimingGuide(),
  buildQuotaIncreaseGuide(),
  buildReleasePaceGuide(),
  buildConversionShortfallGuide(),
  buildProportionalCheckGuide(),
  {
    slug: "who-receives-ev-subsidy-dealer-deduction",
    title: "전기차 보조금은 누가 받나: 대리점 대리 신청과 차값 차감 구조, 계약서에서 확인할 것",
    description:
      "전기차 구매 보조금은 구매자를 위한 돈이지만 대부분 구매자 통장으로 들어오지 않습니다. 대리점이 신청을 대행하고, 지자체가 제작·수입사에 지급하며, 구매자는 차값에서 보조금을 뺀 금액을 냅니다. 돈과 서류가 움직이는 순서, 돈은 제작사로 가도 의무는 구매자에게 남는 점, 견적서·계약서에서 확인할 항목을 정리했습니다.",
    category: "신청",
    published: "2026-12-15",
    updated: "2026-12-15",
    keywords: ["전기차 보조금 누가 받나", "전기차 보조금 차감 결제", "전기차 보조금 대리점 신청", "전기차 보조금 계약서 확인"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: EV_PORTAL.remain },
    ],
    body: `
<p>"보조금은 언제 제 통장으로 들어오나요?"는 처음 전기차를 사는 분들이 많이 묻는 질문입니다. 개인이 신차를 살 때 보조금은 대부분 구매자 통장으로 들어오지 않습니다. 대리점이 신청을 대행하고, 지자체가 제작·수입사에 보조금을 지급하며, 구매자는 처음부터 차값에서 보조금을 뺀 금액만 냅니다. 이를 '차감 결제'라고 부릅니다. 이 구조를 알면 견적서와 계약서에서 무엇을 확인해야 하는지가 보입니다. 구체적인 신청 주체와 기한은 <strong>거주지 공고가 기준</strong>입니다.</p>

<h2>1. 돈과 서류가 움직이는 순서</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>단계</th><th>주로 하는 사람</th><th>구매자가 할 일</th><th>확인할 것</th></tr></thead>
<tbody>
<tr><td>계약</td><td>구매자·대리점</td><td>계약서 서명, 계약금</td><td>보조금 차감 표시, 미선정 시 처리</td></tr>
<tr><td>구매지원 신청 접수</td><td>대리점(누리집 입력)</td><td>신청서·주민등록 서류 제공</td><td>어느 지자체·차수·물량으로 접수했는지</td></tr>
<tr><td>대상자 선정</td><td>지자체</td><td>선정 결과 확인</td><td>선정 통보일, 출고 기한</td></tr>
<tr><td>출고·등록</td><td>대리점·구매자</td><td>잔금(차값 − 보조금) 결제, 등록</td><td>잔금에 보조금이 빠졌는지</td></tr>
<tr><td>지급 신청</td><td>대리점</td><td>등록증 사본 등 서류 제공</td><td>공고가 정한 제출 기한</td></tr>
<tr><td>보조금 지급</td><td>지자체 → 제작·수입사</td><td>없음</td><td>지급 완료 여부(대리점 문의)</td></tr>
</tbody>
</table></div>
<p>차감 결제 덕분에 구매자는 보조금만큼의 돈을 먼저 냈다가 돌려받는 과정을 거치지 않습니다. 대신 잔금은 '보조금이 나온다'는 전제로 계산되므로, 출고 시점에 선정이 확정됐는지와 잔금에 빠진 보조금이 견적의 금액과 같은지를 결제 전에 대조하는 것이 구매자가 할 일입니다. 다른 지자체로 이사하거나 공고가 바뀌면 이 전제가 흔들릴 수 있습니다.</p>
<p>단계별 기한과 서류는 <a href="/guide/how-to-apply-ev-subsidy-2026">신청 방법 7단계</a>와 <a href="/guide/ev-subsidy-documents-checklist">서류 체크리스트</a>에 정리돼 있습니다.</p>

<h2>2. 돈은 제작사로 가도 의무는 구매자에게 남는다</h2>
<p>보조금이 제작·수입사 계좌로 들어간다고 해서 대리점이나 제작사가 받는 돈이 되는 것은 아닙니다. 지원 대상은 구매자이고, 그래서 거주 요건(공고가 정한 기간, 대개 30일 이상, 지자체별 상이), 재지원 제한, 의무운행 8년 같은 조건도 구매자에게 걸립니다. 의무운행 기간에 국내에서 차를 팔면 매수인이 남은 의무를 승계하고, 수출·말소는 지침의 운행기간별 회수요율표에 따라 환수됩니다(<a href="/guide/delivery-deadline-mandatory-period-refund">출고기한·의무운행 정리</a>).</p>
<p>리스·장기렌트는 차의 소유자가 리스사라 리스사가 보조금을 신청하고 받는 구조이고(<a href="/guide/lease-long-term-rent-ev-subsidy-quote-check">리스·장기렌트 보조금</a>), 법인·개인사업자는 사업장 기준이 적용됩니다. 이 글은 개인이 신차를 사는 경우를 기준으로 합니다.</p>

<h2>3. 견적서·계약서에서 확인할 항목</h2>
<div class="table-wrap"><table>
<thead><tr><th>항목</th><th>왜 확인하나</th></tr></thead>
<tbody>
<tr><td>국비·지방비·전환지원 국비가 따로 적혀 있는지</td><td>'보조금' 한 줄로 묶이면 어느 항목이 빠졌는지 알기 어렵다</td></tr>
<tr><td>어느 지자체 공고 기준 금액인지</td><td>거주지와 기준 지역이 다르면 지방비가 달라진다</td></tr>
<tr><td>대리점 할인과 보조금이 구분돼 있는지</td><td>보조금을 할인처럼 보이게 적으면 실제 할인이 가려진다</td></tr>
<tr><td>미선정·선정 취소 때 처리</td><td>계약금 반환, 계약 해제, 차액 부담 조건</td></tr>
<tr><td>지급 신청 서류 역할 분담</td><td>누가 어떤 서류를 언제까지 내는지</td></tr>
</tbody>
</table></div>
<p>전환지원 국비는 국비 500만원 이상 차종이 최대 100만원이고, 그 미만은 국비에 비례해 줄어듭니다(<a href="/guide/conversion-incentive-100">전환지원금 조건</a>). 견적에 전환지원이 들어갔다면 내연기관차 처분 요건을 내가 충족하는지도 함께 확인하세요.</p>

<h2>4. 보조금이 안 나오거나 줄면 누가 부담하나</h2>
<p>차감 결제는 보조금이 나온다는 전제로 잔금을 계산합니다. 대상자로 선정되지 않거나, 선정 뒤 출고 기한을 넘기거나, 지급 신청 서류가 빠지면 보조금이 지급되지 않을 수 있습니다. 이때 차액을 누가 내는지, 계약을 해제할 수 있는지는 <strong>계약서 조항에 따라 달라집니다</strong>. 조항이 없으면 분쟁이 생기기 쉬우니 서명 전에 확인하세요. 선정 취소가 생기는 단계와 대응은 <a href="/guide/ev-subsidy-selection-cancellation-reasons">선정 취소 사유 모음</a>에 있습니다.</p>
<p>공고가 바뀌어 지방비가 달라지는 경우도 있습니다. 견적의 금액이 어느 시점 공고 기준인지, 출고 때 금액이 달라지면 어떻게 정산하는지 대리점에 물어 두세요.</p>

<h2>5. 진행 상황을 확인하는 법</h2>
<ul>
<li>접수 뒤에는 대리점에 접수 날짜와 접수 지자체, 선정 여부를 문자로 받아 두세요.</li>
<li>선정 통보를 받으면 출고 기한을 계산해 대리점과 출고 예정일을 맞춰 두세요.</li>
<li>출고 뒤에는 지급 신청 서류가 기한 안에 들어갔는지 확인하세요. 답이 불분명하면 지자체 담당 부서에 문의할 수 있습니다.</li>
</ul>
<p>계약 전에 물어볼 질문은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점에 확인할 질문 10가지</a>에 정리돼 있습니다.</p>
`,
    faq: [
      { q: "보조금이 제 통장으로 들어오나요?", a: "개인이 신차를 살 때는 보통 들어오지 않습니다. 지자체가 제작·수입사에 지급하고, 구매자는 차값에서 보조금을 뺀 금액만 냅니다. 잔금에 보조금이 빠졌는지 확인하세요." },
      { q: "보조금이 안 나오면 차액을 제가 내야 하나요?", a: "계약서 조항에 따라 다릅니다. 미선정·선정 취소 때의 계약 해제와 차액 부담 조건을 서명 전에 확인하고, 조항이 없으면 특약으로 남겨 두세요." },
      { q: "보조금을 제작사가 받으면 의무운행도 제작사 책임인가요?", a: "아닙니다. 지원 대상은 구매자라 거주 요건, 재지원 제한, 의무운행 8년 같은 조건은 구매자에게 적용됩니다." },
    ],
  },
  buildMovingGuide(),
  buildReopenHistoryGuide(),
  buildLocalDistributionGuide(),
  buildImportNationalGuide(),
  buildTrimNationalGuide(),
  buildSoldOutTypesGuide(),
  buildNoticePatternGuide(),
  buildLeaseGuide(),
  buildNoticeReadingGuide(),
  {
    slug: "ev-acquisition-tax-excise-reduction-process",
    title: "전기차 취득세·개별소비세 감면은 어떻게 적용되나: 등록 창구와 견적서에서 확인할 것",
    description:
      "전기차 세금 감면은 따로 신청서를 내는 보조금과 달리 세목마다 적용되는 시점과 주체가 다릅니다. 개별소비세는 제작·수입사 단계에서, 취득세는 등록 때 신고 단계에서 반영됩니다. 견적서와 취득세 신고 내역에서 확인할 항목, 다른 감면과 겹칠 때 볼 점, 연말 기한과 관련해 확인할 것을 정리했습니다. 개인별 감면액은 등록 기관 산출 내역이 기준입니다.",
    category: "혜택",
    published: "2026-11-10",
    updated: "2026-11-10",
    keywords: ["전기차 취득세 감면 신청", "전기차 개별소비세 감면", "전기차 등록 취득세", "전기차 세금 감면 확인"],
    sources: [
      { title: "국가법령정보센터 · 지방세특례제한법 (제66조 친환경자동차 취득세 감면, 제180조 중복 감면 배제)", url: encodeURI("https://www.law.go.kr/법령/지방세특례제한법") },
      { title: "국가법령정보센터 · 조세특례제한법 (제109조 친환경자동차 개별소비세 감면)", url: encodeURI("https://www.law.go.kr/법령/조세특례제한법") },
      { title: "위택스 · 지방세 신고·납부 조회", url: "https://www.wetax.go.kr" },
      portal,
    ],
    body: `
<p>보조금은 대리점이 무공해차 통합누리집으로 신청하고 지자체가 선정합니다. 반면 전기차 세금 감면은 별도 신청 접수나 선정 절차가 있는 사업이 아니라, <strong>세금이 매겨지는 단계에서 법령에 따라 반영</strong>됩니다. 그래서 구매자가 할 일은 "신청"보다 "반영됐는지 확인"에 가깝습니다. 이 글은 개별소비세와 취득세가 각각 언제, 누구를 거쳐 반영되는지와 등록 창구·견적서에서 볼 항목을 정리했습니다. 개인별 감면액은 차종·가격·다른 감면 여부에 따라 달라지므로 <strong>등록 기관이 산출한 내역이 기준</strong>입니다. 세제 혜택 전체 개요는 <a href="/guide/ev-tax-benefits-2026">전기차 세제 혜택 정리</a>에 있습니다.</p>

<h2>세목별로 반영되는 시점과 주체가 다르다</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>세목</th><th>근거 법령</th><th>반영 시점</th><th>처리 주체</th><th>구매자가 볼 서류</th></tr></thead>
<tbody>
<tr><td>개별소비세·교육세</td><td>조세특례제한법 제109조</td><td>제조장 반출·수입 신고 때</td><td>제작사·수입사</td><td>가격표·견적서의 세제 혜택 표기</td></tr>
<tr><td>취득세</td><td>지방세특례제한법 제66조</td><td>신규·이전 등록 전 신고·납부 때</td><td>구매자(대개 대리점·등록대행이 처리)</td><td>취득세 신고서·납부 영수증</td></tr>
<tr><td>공채 매입</td><td>지자체 조례</td><td>등록 때</td><td>등록 창구</td><td>공채 매입·할인 내역</td></tr>
<tr><td>자동차세</td><td>지방세법</td><td>보유 기간 매년</td><td>시·군·구</td><td>자동차세 고지서</td></tr>
</tbody>
</table></div>
<p>표는 일반적인 흐름입니다. 공채 매입 기준은 지자체 조례로 정해져 지역마다 다르므로 등록 창구나 지자체에 확인하세요. 이 사이트의 <a href="/calculator">보조금 계산기</a>는 세금을 합산하지 않습니다.</p>

<h2>개별소비세: 가격표에 이미 들어 있는지 확인</h2>
<p>개별소비세는 차가 공장에서 나오거나 수입 신고될 때 제작사·수입사가 신고하는 세금입니다. 전기차 감면도 이 단계에서 법령상 한도 안에서 반영되고, 소비자는 감면이 반영된 판매가격을 보게 됩니다. 구매자가 따로 신청할 것은 없습니다.</p>
<p>확인할 점은 <strong>중복 계산</strong>입니다. 가격표에 '세제 혜택 후 가격'이 적혀 있다면 그 가격에는 이미 감면이 들어 있습니다. 여기서 감면 한도를 한 번 더 빼서 실구매가를 계산하면 실제보다 싸게 보입니다. 견적서의 차량 가격이 세제 혜택 전인지 후인지, 대리점 할인과 보조금이 각각 어디서 빠졌는지 줄 단위로 확인하세요. 보조금은 견적서에서 국비·지방비로 따로 표시되는 것이 일반적입니다.</p>

<h2>취득세: 등록 전 신고 단계에서 반영</h2>
<p>취득세는 차를 등록하기 전에 신고·납부해야 하는 지방세이고, 전기차 감면은 이 신고 때 적용됩니다. 지방세특례제한법 제66조는 요건을 갖춘 전기자동차에 대해 산출된 취득세가 한도(현행 140만원) 이하면 면제하고, 넘으면 한도만큼 공제하는 구조입니다. 감면은 <strong>이미 산출된 세액</strong>에서 빼는 방식이라, 과세표준이 얼마로 잡혔는지에 따라 실제 납부액이 달라집니다. 과세표준을 '차값에서 보조금을 뺀 금액'으로 단정할 수 없으니 신고서의 수치를 직접 확인하세요.</p>
<p>신차는 대부분 대리점이나 등록대행이 신고·납부와 등록을 함께 처리합니다. 직접 등록한다면 시·군·구 차량등록 부서(지역에 따라 차량등록사업소)에서 신고하고, 납부 내역은 위택스에서 조회할 수 있습니다. 중고 전기차를 사서 이전 등록할 때의 감면 적용 여부와 의무운행 승계는 <a href="/guide/used-ev-subsidy-obligation-transfer">중고 전기차 보조금 승계 실무</a>와 함께 창구 산출 내역으로 확인하세요.</p>

<h2>등록 창구·대리점에 확인할 항목</h2>
<ul>
<li><strong>취득세 산출 내역</strong>: 과세표준, 적용 세율, 감면 전 세액, 감면 세액, 납부 세액이 각각 얼마인지</li>
<li><strong>감면 근거</strong>: 어느 조항으로 감면됐는지(전기차 감면인지, 다른 감면인지)</li>
<li><strong>세금 외 비용</strong>: 공채 매입·할인, 번호판, 등록대행 수수료가 따로 적혀 있는지</li>
<li><strong>영수증 보관</strong>: 취득세 납부 영수증과 등록증 사본은 보조금 지급 서류와 함께 보관</li>
</ul>
<p>대리점이 '등록비 일체'로 묶어 견적을 낸 경우 세금과 수수료가 구분되지 않아 감면이 반영됐는지 알기 어렵습니다. 계약 전에 항목별 내역을 요청하고, 답은 문자나 견적서로 남겨 두세요. 계약 전에 물어볼 다른 질문은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점에 확인할 질문 10가지</a>에 있습니다.</p>

<h2>다른 감면과 겹칠 때, 연말 기한과 관련해 볼 점</h2>
<p>다자녀·장애인 등 다른 취득세 감면 대상에 해당하는 경우, 지방세특례제한법 제180조는 같은 과세 대상에 감면 규정이 둘 이상 적용될 때 그중 하나만 적용하는 원칙을 두고 있습니다(법에서 따로 정한 경우 제외). 어느 감면이 적용됐는지는 산출 내역의 감면 근거로 확인하세요. 보조금 우선순위 증빙과 세금 감면 증빙은 제도가 달라 서로 대신하지 않습니다.</p>
<p>법인·개인사업자가 사업용으로 취득하는 경우 세율과 비용 처리가 개인과 다를 수 있습니다. 사업자 구매 흐름은 <a href="/guide/business-ev-subsidy-guide">법인·개인사업자 전기차 보조금</a>을 참고하고, 세무 처리는 세무 대리인에게 확인하세요.</p>
<p>현행 개별소비세·취득세 감면 규정에는 적용 기한(2026년 12월 31일)이 적혀 있습니다. 감면은 세목별 기준 시점(개별소비세는 반출, 취득세는 취득)에 시행 중인 규정으로 적용되므로, 연말에 계약하고 등록이 해를 넘길 수 있다면 그 시점에 적용될 규정을 국가법령정보센터와 대리점에 확인하세요. 이 사이트는 법 개정 결과를 예측하지 않습니다. 해넘김 계약의 보조금 쪽 확인 사항은 <a href="/guide/year-end-ev-contract-delivery-next-year">연말 계약·출고 해넘김</a>에 정리돼 있습니다.</p>
`,
    faq: [
      { q: "전기차 취득세 감면은 따로 신청해야 하나요?", a: "보조금처럼 별도 접수·선정 절차가 있는 것은 아니고, 등록 전 취득세 신고 때 반영됩니다. 신차는 대리점이나 등록대행이 처리하는 경우가 많으니, 취득세 신고서의 감면 세액과 감면 근거가 적혀 있는지 확인하세요." },
      { q: "가격표의 '세제 혜택 후 가격'에서 개별소비세 감면을 또 빼면 되나요?", a: "아닙니다. 그 가격에는 이미 개별소비세·교육세 감면이 반영돼 있어 다시 빼면 중복 계산이 됩니다. 견적서에서 차량 가격, 할인, 보조금이 각각 어디서 빠졌는지 확인하세요." },
      { q: "제 취득세 감면액이 정확히 얼마인지 어디서 알 수 있나요?", a: "과세표준과 다른 감면 적용 여부에 따라 달라지므로 등록 기관이 산출한 취득세 신고 내역이 기준입니다. 납부 후에는 위택스에서 내역을 조회할 수 있습니다." },
    ],
  },
  buildCancellationGuide(),
  {
    slug: "winter-ev-range-and-subsidy-choice",
    title: "겨울철 전기차 주행거리, 보조금 차종 고를 때 같이 봐야 하는 이유: 히트펌프·배터리 용량·충전 환경",
    description:
      "겨울에는 전기차 주행거리가 줄고 충전 시간이 길어집니다. 보조금 금액만 보고 차종을 고르면 겨울 실사용에서 아쉬울 수 있어, 상온·저온 인증 주행거리 확인법, 히트펌프와 배터리 용량이 미치는 영향, 충전 환경과 함께 판단하는 순서를 정리했습니다. 모델별 수치는 제조사·인증 자료로 확인해야 합니다.",
    category: "차종",
    published: "2026-11-03",
    updated: "2026-11-03",
    keywords: ["전기차 겨울 주행거리", "전기차 저온 주행거리", "전기차 히트펌프", "겨울 전기차 차종 선택"],
    sources: [
      { title: "무공해차 통합누리집 · 보조금 지급대상 차종 (차종별 정보)", url: "https://ev.or.kr/nportal/buySupprt/initSubsidyTargetVehicleAction.do" },
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
    ],
    body: `
<p>전기차를 처음 사는 분이 첫 겨울에 가장 많이 놀라는 것이 주행거리입니다. 기온이 내려가면 배터리 화학 반응이 느려지고, 실내 난방에 배터리 전력을 쓰기 때문에 같은 차라도 여름보다 덜 갑니다. 보조금은 차를 고르는 중요한 기준이지만, 매일 타는 거리와 충전 환경을 겨울 기준으로 맞춰 보지 않으면 보조금을 더 받은 차가 오히려 불편할 수 있습니다. 이 글은 계약 전에 겨울 사용을 점검하는 순서를 정리했습니다. 모델별 주행거리 수치는 이 글에 적지 않았으며, 반드시 제조사 제원과 인증 자료로 확인하세요.</p>

<h2>1. 겨울에 주행거리가 줄어드는 이유</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>요인</th><th>왜 영향을 주나</th><th>계약 전 확인할 것</th></tr></thead>
<tbody>
<tr><td>배터리 온도</td><td>낮은 온도에서 배터리가 낼 수 있는 에너지가 줄어듦</td><td>배터리 예열(프리컨디셔닝) 기능 유무</td></tr>
<tr><td>실내 난방</td><td>엔진 열이 없어 난방 전력을 배터리에서 씀</td><td>히트펌프 기본 적용 여부, 옵션 가격</td></tr>
<tr><td>배터리 용량</td><td>같은 비율로 줄어도 용량이 클수록 남는 거리가 많음</td><td>롱레인지·스탠다드 트림 차이</td></tr>
<tr><td>충전 속도</td><td>차가운 배터리는 급속충전 속도가 느려짐</td><td>예열 기능, 주로 쓸 충전기 종류</td></tr>
<tr><td>타이어·휠</td><td>겨울용 타이어와 큰 휠은 전비를 낮춤</td><td>휠 크기별 전비, 겨울 타이어 교체 계획</td></tr>
</tbody>
</table></div>
<p>얼마나 줄어드는지는 차종, 기온, 주행 방식, 난방 사용에 따라 크게 다릅니다. 숫자로 단정하기보다 아래 순서로 내 사용 패턴에 맞는지 확인하는 편이 정확합니다.</p>

<h2>2. 상온·저온 인증 주행거리를 따로 보세요</h2>
<p>국내에서 판매되는 전기차는 인증 과정에서 상온과 저온 조건의 주행거리를 각각 확인받습니다. 광고에는 보통 상온 주행거리가 크게 적혀 있으니, 제조사 제원표나 무공해차 통합누리집의 차종 정보에서 <strong>저온 주행거리</strong>도 함께 찾아보세요. 두 값의 차이가 작을수록 겨울에도 상대적으로 덜 줄어드는 차라고 볼 수 있습니다. 같은 모델이라도 트림·휠 크기마다 값이 다르므로, 계약할 트림 기준으로 확인해야 합니다.</p>

<h2>3. 히트펌프와 배터리 용량: 보조금과 같이 따져 보기</h2>
<p>히트펌프는 실내 난방에 쓰는 전력을 줄여 겨울 주행거리 감소를 완화하는 장치입니다. 기본 사양인 차도 있고 옵션인 차도 있으니, 옵션이라면 가격과 함께 고려하세요. 옵션은 차량 기본가격에 포함되지 않아 보조금 구간(5,300만원 기준선)에는 영향을 주지 않습니다.</p>
<p>배터리 용량은 국비와도 연결됩니다. 국비의 중심인 성능보조금은 주행거리와 전비를 반영해 산정되기 때문에, 대체로 같은 모델의 롱레인지 트림이 스탠다드보다 국비가 높습니다. 누리집 수집값으로 보면 기아 EV3 롱레인지 2WD의 국비는 555만원이고, 같은 계열 스탠다드는 그보다 낮습니다. 겨울 주행거리 여유와 보조금이 같은 방향으로 움직이는 셈이라, 차값 차이가 크지 않다면 롱레인지가 실구매가와 겨울 사용 모두에서 유리할 수 있습니다. 트림별 국비는 각 <a href="/car">차종 페이지</a>의 트림별 표에서 볼 수 있습니다.</p>

<h2>4. 내 출퇴근 거리로 거꾸로 계산하기</h2>
<ol>
<li><strong>하루 최대 주행거리</strong>를 적습니다. 출퇴근 왕복에 주말 장거리 이동까지 넣습니다.</li>
<li>후보 차종의 <strong>저온 인증 주행거리</strong>를 찾습니다. 여기에 난방·고속 주행을 감안해 여유를 둡니다.</li>
<li><strong>충전 주기</strong>를 정합니다. 집이나 직장에서 매일 완속충전이 가능하면 여유가 작아도 되고, 외부 급속충전에 의존하면 여유를 크게 둡니다.</li>
<li>남는 후보끼리 <strong>국비·지방비 합산액과 차값</strong>을 비교합니다. 지역별 합산은 <a href="/calculator">보조금 계산기</a>로 확인할 수 있습니다.</li>
</ol>
<p>아파트에 살아 충전이 불편하다면 겨울에 충전 횟수가 늘어나는 부담이 커집니다. 단지 충전 환경은 <a href="/guide/apartment-ev-charging-checklist">아파트 충전 환경 확인법</a>을 먼저 확인하세요.</p>

<h2>5. 겨울철 운행 습관으로 줄일 수 있는 것</h2>
<ul>
<li>출발 전 충전기에 연결된 상태에서 예약 난방을 쓰면 배터리 대신 전력망 전기로 실내를 데울 수 있습니다.</li>
<li>시트·핸들 열선은 실내 전체 난방보다 전력을 적게 씁니다.</li>
<li>급속충전 전에는 내비게이션 목적지를 충전소로 설정해 배터리 예열 기능이 작동하도록 합니다(지원 차종).</li>
<li>타이어 공기압은 기온이 내려가면 낮아지므로 자주 점검합니다.</li>
</ul>
<p>유지비 계산은 <a href="/guide/charging-cost-and-maintenance">충전요금과 유지비 비교</a>에 정리돼 있습니다. 겨울에는 같은 거리를 가는 데 전력이 더 들기 때문에, 연간 비용을 계산할 때 겨울 전비를 따로 넣어 보는 것이 좋습니다.</p>
`,
    faq: [
      { q: "겨울에는 주행거리가 얼마나 줄어드나요?", a: "차종, 기온, 난방 사용, 주행 속도에 따라 크게 달라 한 숫자로 말하기 어렵습니다. 제조사 제원이나 무공해차 통합누리집에서 상온·저온 인증 주행거리를 함께 확인해 차이를 보는 것이 가장 정확합니다." },
      { q: "히트펌프 옵션을 넣으면 보조금이 줄어드나요?", a: "아닙니다. 보조금 구간은 옵션을 뺀 트림 기본가격 기준이라 히트펌프 같은 옵션을 넣어도 구간이 바뀌지 않습니다. 다만 히트펌프가 기본 사양인 트림과 옵션인 트림의 기본가격 차이는 확인하세요." },
      { q: "롱레인지와 스탠다드 중 겨울에는 어느 쪽이 나은가요?", a: "배터리 용량이 큰 롱레인지가 같은 비율로 줄어도 남는 거리가 많습니다. 국비도 대체로 롱레인지가 높아, 차값 차이를 보조금 차이와 함께 따져 보면 롱레인지가 유리한 경우가 많습니다." },
    ],
  },
  buildYearEndGuide(),
  {
    slug: "business-ev-subsidy-guide",
    title: "법인·개인사업자 전기차 보조금: 어느 지자체에 신청하나, 물량은 어떻게 다른가, 세무에서 흔한 오해",
    description:
      "법인과 개인사업자는 개인과 신청 기준이 다릅니다. 사업장 소재지 기준 신청, 법인·기관 물량과 대수 제한, 개인사업자가 개인 물량과 사업자 물량 중 무엇을 고르는지, 전환지원 자격, 회계·세무에서 자주 헷갈리는 점을 정리했습니다. 세부 기준은 지자체 공고와 세무 전문가 확인이 필요합니다.",
    category: "신청",
    published: "2026-10-27",
    updated: "2026-10-27",
    keywords: ["법인 전기차 보조금", "개인사업자 전기차 보조금", "법인 물량 전기차", "사업자 전기차 보조금 신청"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "무공해차 통합누리집 · 지자체별 공고·지급현황", url: "https://ev.or.kr/nportal/buySupprt/initSubsidyPaymentCheckAction.do" },
    ],
    body: `
<p>전기차 보조금 공고를 보면 개인 물량 외에 "법인·기관" 물량이 따로 있습니다. 법인이나 개인사업자 명의로 차를 사면 신청하는 지자체, 쓸 수 있는 물량, 대수 제한, 받을 수 있는 추가 지원이 개인과 달라집니다. 이 글은 사업자가 계약 전에 알아야 할 차이를 정리했습니다. 물량 구분과 대수 제한은 지자체 공고마다 다르고, 회계·세무 처리는 사업자의 상황에 따라 달라지므로 <strong>공고 원문과 담당 세무사 확인이 기준</strong>입니다.</p>

<h2>1. 신청 지자체: 주소지가 아니라 사업장</h2>
<p>개인은 주민등록 주소지 공고로 신청하지만, 법인은 법인등기부상 본점이나 사업자등록증상 사업장 소재지 지자체 공고를 따르는 것이 일반적입니다. 지점이 여러 곳인 법인은 어느 사업장 기준으로 신청할 수 있는지 공고에 정해져 있는 경우가 많으니 먼저 확인하세요. 개인사업자는 주소지와 사업장이 다른 시·군이면 어느 쪽 공고로 신청할지 공고 문구에 따라 달라집니다.</p>
<p>서류도 달라집니다. 개인이 주민등록등본을 내는 자리에 법인은 법인등기부등본과 사업자등록증을, 개인사업자는 사업자등록증을 내는 것이 일반적이고, 대리점이 대행할 때는 위임 관련 서류가 추가될 수 있습니다. 발급일 기준과 정확한 목록은 공고에 적혀 있으니 <a href="/guide/ev-subsidy-documents-checklist">서류 체크리스트</a>와 함께 대조해 보세요.</p>
<p>지방비는 지역마다 크게 다르므로 사업장이 있는 시·군의 금액과 잔여 물량을 <a href="/region">지역별 보조금</a>에서 먼저 확인해 두면 계획이 쉬워집니다.</p>

<h2>2. 개인·법인·개인사업자 비교</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>구분</th><th>신청 기준지</th><th>물량</th><th>확인할 것</th></tr></thead>
<tbody>
<tr><td>개인</td><td>주민등록 주소지</td><td>일반·우선순위 물량</td><td>거주 기간 요건, 재지원 제한</td></tr>
<tr><td>개인사업자</td><td>공고에 따라 주소지 또는 사업장</td><td>개인 물량 또는 사업자 물량 (공고별)</td><td>어느 물량으로 접수하는지, 사업자등록 기간 요건</td></tr>
<tr><td>법인·기관</td><td>본점 또는 사업장 소재지</td><td>법인·기관 물량</td><td>법인당 대수 제한, 운행 목적 제한</td></tr>
<tr><td>리스·렌트</td><td>소유자인 리스·렌트사 기준</td><td>공고에 따라 별도</td><td>견적서에 보조금 반영 여부</td></tr>
</tbody>
</table></div>
<p>표는 일반적인 흐름이며, 실제 구분과 요건은 해당 연도 지자체 공고가 우선입니다.</p>

<h2>3. 법인 물량과 대수 제한</h2>
<p>법인·기관 물량은 개인 물량과 따로 배정되어, 개인 물량이 소진돼도 법인 물량이 남아 있거나 그 반대인 경우가 생깁니다. 많은 지자체가 법인당 신청 대수에 상한을 두므로 여러 대를 한꺼번에 계획한다면 공고의 대수 제한 조항을 먼저 확인하세요. 상한을 넘는 차량은 보조금 없이 사야 하거나 다음 공고를 기다려야 합니다.</p>
<p>개인사업자는 공고에 따라 개인 물량과 사업자 물량 가운데 하나를 고를 수 있는 경우가 있습니다. 개인 물량이 소진됐는데 사업자 물량이 남아 있다면 사업자로 신청하는 방법이 생기지만, 그 경우 명의·서류·세무 처리가 사업자 기준으로 바뀝니다. 물량 구분은 <a href="/guide/priority-vs-general-vs-corporate">우선순위·일반·법인 물량의 차이</a>에서 자세히 볼 수 있습니다.</p>

<h2>4. 전환지원과 추가 지원은 자격이 다를 수 있습니다</h2>
<p>전환지원 국비는 2026-06-23 개정 지침 기준으로 본인 명의로 최초등록 후 3년 이상 지나고 3년 이상 보유한 내연기관차(하이브리드 제외)를 처분하는 경우가 대상이며, 개인을 중심으로 설계된 제도입니다. 법인이 같은 혜택을 받을 수 있는지는 공고 원문을 확인해야 합니다. 다자녀·청년 같은 추가 지원도 개인 요건이라 법인 명의 구매에는 적용되지 않는 경우가 많습니다. 조건은 <a href="/guide/conversion-incentive-100">전환지원금 조건</a>에 정리돼 있습니다.</p>

<h2>5. 회계·세무에서 흔한 오해</h2>
<ul>
<li><strong>"보조금은 매출이라 세금을 낸다"</strong> — 보조금을 어떻게 회계 처리하는지는 사업자 유형과 회계 기준에 따라 다릅니다. 취득가액에서 차감하는 방식이 쓰이기도 하므로 담당 세무사에게 확인하세요.</li>
<li><strong>"감가상각은 차값 전체로 한다"</strong> — 보조금을 받은 차량은 감가상각 기준 금액이 달라질 수 있습니다. 업무용 승용차 비용 처리 규정과 함께 세무사와 정리하는 것이 안전합니다.</li>
<li><strong>"의무운행은 개인에게만 있다"</strong> — 법인 차량에도 의무운행기간(8년)이 적용됩니다. 국내 매각은 매수인이 승계하지만, 수출·말소나 법인 정리 과정에서 환수 문제가 생길 수 있습니다. 자세한 내용은 <a href="/guide/used-ev-subsidy-obligation-transfer">의무운행 승계 가이드</a>를 참고하세요.</li>
</ul>
<p>사업자 구매는 신청 기준지, 물량, 대수 제한, 세무까지 확인할 것이 많습니다. 계약 전 대리점에 확인할 질문은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점 질문 10가지</a>에 정리돼 있으니, 사업자 명의라는 점을 먼저 알리고 같은 질문을 해 보세요.</p>
`,
    faq: [
      { q: "개인사업자는 개인 물량과 사업자 물량 중 무엇으로 신청해야 하나요?", a: "지자체 공고에 따라 다릅니다. 둘 중 하나를 고를 수 있는 곳도 있고 한쪽만 허용하는 곳도 있습니다. 물량 잔여, 받을 수 있는 추가 지원, 세무 처리를 비교해 고르고, 공고 원문으로 허용 여부를 확인하세요." },
      { q: "법인은 몇 대까지 보조금을 받을 수 있나요?", a: "법인당 신청 대수 상한은 지자체 공고마다 다릅니다. 여러 대를 계획한다면 사업장 소재지 공고의 대수 제한 조항을 먼저 확인하세요." },
      { q: "법인도 전환지원금을 받을 수 있나요?", a: "전환지원 국비는 본인 명의로 3년 이상 보유한 내연기관차를 처분하는 경우를 중심으로 설계돼 있습니다. 법인 명의 적용 여부는 공고 원문과 지자체 담당 부서에 확인해야 합니다." },
    ],
  },
  {
    slug: "used-ev-subsidy-obligation-transfer",
    title: "보조금 받은 중고 전기차 사고팔 때: 의무운행 8년 승계와 이전등록 전 확인할 것",
    description:
      "구매보조금을 받은 전기차는 등록일부터 8년의 의무운행기간이 붙고, 국내에서 사고팔면 매수인이 남은 기간을 이어받습니다. 판매자와 구매자가 각각 확인할 것, 수출·말소 시 환수, 재지원 제한과의 차이를 거래 순서대로 정리했습니다.",
    category: "혜택",
    published: "2026-10-20",
    updated: "2026-10-20",
    keywords: ["중고 전기차 의무운행 승계", "전기차 보조금 승계", "보조금 전기차 중고 판매", "전기차 의무운행기간 8년"],
    sources: [
      { title: "기후에너지환경부 · 2026년 전기자동차 보급사업 업무처리지침 (2026-06-23 개정)", url: "https://mcee.go.kr/home/web/public_info/read.do?menuId=10123&publicInfoId=1144" },
      { title: "국가법령정보센터 · 대기환경보전법 시행규칙 (보조금 회수 관련 별표)", url: "https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&lsId=007038" },
    ],
    body: `
<p>전기차 보조금은 차를 받는 순간 끝나는 돈이 아닙니다. 2026년 지침 기준으로 보조금을 받은 차에는 등록일부터 <strong>8년의 의무운행기간</strong>이 붙습니다. 그렇다고 8년 동안 못 판다는 뜻은 아닙니다. 국내에서 사고파는 것은 허용되고, 사는 사람이 남은 기간을 그대로 이어받습니다. 이 글은 보조금 지원 차량을 중고로 팔거나 살 때 각자 확인할 점을 거래 순서대로 정리했습니다. 세부 절차와 서류는 차량을 등록한 지자체 공고와 담당 부서 안내가 기준입니다.</p>

<h2>1. 기본 구조: 국내 매매는 승계, 말소는 환수</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>상황</th><th>보조금 처리</th><th>누가 영향을 받나</th></tr></thead>
<tbody>
<tr><td>국내 개인·업체에 판매(이전등록)</td><td>환수 없음, 매수인이 남은 의무운행기간 승계</td><td>매수인</td></tr>
<tr><td>의무운행기간 중 수출 목적 말소</td><td>운행기간별 회수요율로 환수</td><td>말소 당시 소유자</td></tr>
<tr><td>의무운행기간 중 폐차 등 기타 말소</td><td>사유에 따라 환수 대상, 불가피한 사고는 예외 확인</td><td>말소 당시 소유자</td></tr>
<tr><td>의무운행기간 경과 후</td><td>환수 없음</td><td>-</td></tr>
</tbody>
</table></div>
<p>예전에 많이 알려진 "2년 의무운행, 남은 개월 ÷ 24만큼 반납"은 현재 지침과 다릅니다. 환수 비율은 지침의 운행기간별 회수요율표를 따르며, 구체적인 요율은 지침 별표와 지자체 공고로 확인해야 합니다. 자세한 비교는 <a href="/guide/delivery-deadline-mandatory-period-refund">출고기한·의무운행·환수 기준</a>에 정리돼 있습니다.</p>

<h2>2. 판매자가 거래 전에 할 일</h2>
<ul>
<li><strong>등록일과 남은 기간 계산</strong> — 자동차등록증의 최초등록일을 기준으로 의무운행기간 8년 중 몇 년이 남았는지 계산해 매수인에게 알립니다.</li>
<li><strong>보조금을 받은 지자체 확인</strong> — 승계 관련 안내나 신고 절차가 있는지 해당 지자체 담당 부서에 문의합니다. 지자체마다 요구하는 확인 방식이 다를 수 있습니다.</li>
<li><strong>수출 업체 매입은 따로 확인</strong> — 매입 업체가 국내 재판매가 아니라 수출을 할 경우, 말소 시점의 소유자에게 환수 문제가 생길 수 있습니다. 매입 목적을 계약서에 적어 두는 것이 안전합니다.</li>
<li><strong>리스·할부 잔여 확인</strong> — 리스 차량은 소유자가 리스사이므로 승계 처리도 리스사를 통해 진행됩니다.</li>
</ul>

<h2>3. 구매자가 계약 전에 확인할 것</h2>
<ol>
<li><strong>보조금 지원 차량인지</strong> — 판매자에게 직접 묻고, 확인이 어렵다면 차량을 등록한 지자체에 문의합니다. 신차 때 보조금을 받았다면 남은 의무운행기간을 이어받게 됩니다.</li>
<li><strong>남은 의무운행기간</strong> — 최초등록일부터 8년이 기준입니다. 이 기간 안에 내가 수출하거나 말소하면 환수 대상이 될 수 있다는 점을 알고 사야 합니다.</li>
<li><strong>배터리 상태</strong> — 보조금과 별개로 중고 전기차의 핵심 가치는 배터리입니다. 제조사 서비스센터나 진단 서비스로 상태 확인서를 받아 두세요.</li>
<li><strong>내 보조금 자격과의 관계</strong> — 중고차는 구매보조금 대상이 아닙니다. 중고 전기차를 사도 나중에 신차를 살 때 재지원 제한(보통 2년)은 본인이 신차 보조금을 받은 이력 기준이라 별개입니다.</li>
</ol>
<p>가격 협상에서도 남은 의무운행기간은 고려 요소가 됩니다. 기간이 많이 남은 차는 수출 판매가 어려워 중고차 업체의 매입가가 낮아질 수 있고, 기간이 거의 끝난 차는 이런 제약이 줄어듭니다. 같은 연식이라도 최초등록일에 따라 조건이 달라지니 등록증으로 날짜를 꼭 확인하세요.</p>
<p>중고차는 보조금 대신 취득세 감면 같은 세제 혜택이 적용될 수 있습니다. 감면 조건과 한도는 법령 기준으로 확인해야 하며, <a href="/guide/ev-tax-benefits-2026">전기차 세제 혜택</a>에서 흐름을 볼 수 있습니다.</p>

<h2>4. 의무운행과 재지원 제한은 다른 규정입니다</h2>
<p>두 규정은 숫자가 비슷해 자주 헷갈립니다. 의무운행기간(8년)은 <strong>차량</strong>에 붙는 의무라 소유자가 바뀌어도 차를 따라갑니다. 재지원 제한(보통 2년, 지자체별 상이)은 <strong>사람</strong>에 붙는 제한으로, 보조금을 받은 사람이 일정 기간 다시 신차 보조금을 받지 못하게 합니다. 그래서 보조금 차량을 팔았다고 판매자의 재지원 제한이 풀리는 것은 아니고, 중고로 산 사람이 재지원 제한을 받는 것도 아닙니다.</p>

<h2>5. 거래 순서 요약</h2>
<ol>
<li>판매자: 최초등록일과 남은 의무운행기간을 확인하고 매수인에게 고지</li>
<li>판매자: 보조금을 받은 지자체에 승계 관련 절차가 있는지 문의</li>
<li>구매자: 배터리 상태 확인서와 남은 의무운행기간을 확인하고 계약</li>
<li>계약서에 "보조금 지원 차량, 남은 의무운행기간 승계, 수출 목적 아님"을 적어 두기</li>
<li>이전등록 후 필요한 경우 지자체 안내에 따라 승계 확인</li>
</ol>
<p>신차 보조금 신청 흐름은 <a href="/guide/how-to-apply-ev-subsidy-2026">신청 방법 7단계</a>, 법인·리스 차량의 경우는 <a href="/guide/used-ev-and-corporate-subsidy">중고·법인·리스 보조금</a>을 함께 보세요.</p>
`,
    faq: [
      { q: "보조금 받은 전기차를 산 지 1년 만에 팔아도 되나요?", a: "국내에서 판매하는 것은 가능하고, 매수인이 남은 의무운행기간을 승계하므로 판매자에게 환수가 생기지 않습니다. 다만 매입자가 수출 목적이라면 말소 시점에 환수 문제가 생길 수 있으니 계약서에 용도를 적어 두세요." },
      { q: "중고로 산 전기차를 해외로 가져가면 어떻게 되나요?", a: "의무운행기간(최초등록일부터 8년) 안에 수출 목적으로 말소하면 운행기간별 회수요율에 따라 보조금이 환수될 수 있습니다. 승계한 매수인도 대상이 되므로 구매 전에 남은 기간을 확인하세요." },
      { q: "보조금 차량을 팔면 다음 신차 보조금을 바로 받을 수 있나요?", a: "재지원 제한은 차량이 아니라 사람에게 붙는 규정이라 차를 팔아도 풀리지 않습니다. 보조금을 받은 날부터 지자체가 정한 기간(보통 2년)이 지나야 다시 신청할 수 있습니다." },
    ],
  },
  {
    slug: "apartment-ev-charging-checklist",
    title: "아파트에서 전기차 충전, 계약 전에 확인할 것: 충전기 수·사용 규칙·요금·증설 절차",
    description:
      "아파트에 살면서 전기차를 사려면 차보다 충전 환경을 먼저 봐야 합니다. 단지 충전기 수와 종류, 관리규약의 사용 규칙, 충전 요금 부과 방식, 충전기가 부족할 때 입주자대표회의를 거쳐 늘리는 절차와 전기 용량 확인까지 계약 전 점검 순서로 정리했습니다.",
    category: "혜택",
    published: "2026-10-13",
    updated: "2026-10-13",
    keywords: ["아파트 전기차 충전", "아파트 충전기 설치", "아파트 전기차 충전 규칙", "입주자대표회의 충전기"],
    sources: [portal, law],
    body: `
<p>단독주택과 달리 아파트에서는 전기차 충전이 내 마음대로 되지 않습니다. 주차장은 공용 공간이고, 충전기 설치·위치·요금·사용 시간은 단지 차원에서 정해집니다. 그래서 아파트 거주자는 <strong>차 계약보다 단지 충전 환경 확인이 먼저</strong>입니다. 보조금을 받아 차를 들여왔는데 충전할 곳이 마땅치 않으면 결국 외부 급속충전소를 오가게 되고, 유지비 계산도 처음 예상과 달라집니다. 이 글은 관리사무소에 물어볼 항목과 충전기가 부족할 때의 절차를 순서대로 정리했습니다.</p>

<h2>1. 관리사무소에 먼저 물어볼 다섯 가지</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>확인 항목</th><th>왜 중요한가</th><th>답을 들은 뒤 판단</th></tr></thead>
<tbody>
<tr><td>충전기 대수와 종류(완속·급속)</td><td>세대 수 대비 충전기가 적으면 대기가 길어짐</td><td>내 동 주차장 가까이에 있는지까지 확인</td></tr>
<tr><td>운영 주체(관리주체·충전사업자)</td><td>고장 신고·요금 문의 창구가 달라짐</td><td>회원카드·앱 가입이 필요한지 확인</td></tr>
<tr><td>사용 규칙(시간·이동 주차)</td><td>충전 완료 후 차를 빼야 하는 규칙이 흔함</td><td>야간 충전 후 아침 이동이 가능한지 판단</td></tr>
<tr><td>요금 부과 방식</td><td>충전사업자 요금제인지 관리비 합산인지</td><td>집 충전 단가로 유지비를 다시 계산</td></tr>
<tr><td>증설 계획 유무</td><td>이미 계획이 있으면 기다리는 편이 빠름</td><td>없으면 입주자대표회의 안건 상정 검토</td></tr>
</tbody>
</table></div>
<p>답은 단지마다 다르고 관리규약이 바뀌면 함께 바뀌므로, 계약 직전에 한 번 더 확인하는 것이 안전합니다.</p>
<p>신축 단지라면 입주 시점에 충전기가 이미 설치돼 있는 경우가 많지만, 구축 단지는 설치 대수가 적거나 일부 동에만 몰려 있을 수 있습니다. 이사를 앞두고 있다면 새 단지의 충전 환경도 같은 항목으로 미리 물어보세요. 거주지가 바뀌면 지방비를 받는 지자체도 바뀌므로 보조금 신청 시점과 전입 시점도 함께 따져야 합니다.</p>

<h2>2. 충전기 수만 보지 말고 '쓸 수 있는 시간'을 보세요</h2>
<p>충전기가 몇 대 있어도 이미 전기차가 많은 단지라면 퇴근 시간대에 자리가 차 있을 수 있습니다. 완속충전기는 한 번에 몇 시간씩 걸리므로 대수보다 <strong>회전율</strong>이 중요합니다. 관리사무소나 이웃에게 저녁 시간대 사용 상황을 물어보거나, 충전사업자 앱에서 해당 단지 충전기의 사용 중 표시를 며칠 살펴보면 대략 감을 잡을 수 있습니다.</p>
<p>충전 완료 후 일정 시간 안에 차를 옮기도록 정한 단지도 있습니다. 이런 규칙이 있으면 밤새 충전해 두고 아침에 빼는 방식이 어려울 수 있으니, 내 생활 패턴과 맞는지 먼저 따져 보세요. 일부 단지는 화재 예방을 이유로 관리규약에 충전 관련 제한을 두기도 하므로, 규약 원문을 받아 보는 것이 가장 정확합니다.</p>

<h2>3. 요금: 충전사업자 요금제인지 관리비 합산인지</h2>
<p>아파트 충전기 요금은 크게 두 가지 방식입니다. 충전사업자가 운영하면 그 사업자의 회원 요금이 적용되고 앱이나 카드로 결제합니다. 관리주체가 운영하거나 개인 전용 충전기를 단 경우에는 별도 계량기로 사용량을 측정해 관리비에 더하는 방식이 쓰입니다. 어느 쪽이든 <strong>kWh당 단가</strong>를 알아야 휘발유차 대비 연료비 절감 효과를 제대로 계산할 수 있습니다. 단가를 알았다면 <a href="/guide/charging-cost-and-maintenance">충전요금과 유지비 비교</a>에 대입해 보세요.</p>

<h2>4. 충전기가 부족하면: 늘리는 절차</h2>
<ol>
<li><strong>관리사무소에 수요 전달</strong> — 전기차 보유·구매 예정 세대가 몇 곳인지 알려야 안건이 됩니다. 이웃 전기차 이용자와 함께 요청하면 설득력이 커집니다.</li>
<li><strong>입주자대표회의 안건 상정</strong> — 설치 위치(주차면), 운영 방식(충전사업자 위탁·자체 운영), 비용 분담을 정합니다. 회의가 한 달에 한 번이라면 그만큼 시간이 걸립니다.</li>
<li><strong>전기 용량 검토</strong> — 단지 수전 설비 용량에 여유가 있는지 확인합니다. 부족하면 변압기 증설 등 공사가 필요해 기간과 비용이 크게 늘어납니다.</li>
<li><strong>지원 사업·사업자 선정</strong> — 공용 충전기 확충 지원 사업이나 충전사업자 설치 프로그램을 활용하면 단지 부담을 줄일 수 있습니다. 대상과 조건은 해당 연도 공고로 확인해야 합니다.</li>
</ol>
<p>지원 사업의 신청 주체와 공용·비공용 차이는 <a href="/guide/home-ev-charger-installation-support">완속충전기 설치 지원 가이드</a>에 따로 정리해 두었습니다.</p>

<h2>5. 차량 보조금 일정과 맞춰 움직이기</h2>
<p>차량 보조금은 대상자로 선정된 뒤 통상 2개월 안에 출고·등록해야 합니다. 충전기 증설은 안건 상정부터 공사까지 그보다 오래 걸리는 경우가 많으니, 차를 계약하기 전에 단지 충전 환경을 확인하고 필요하면 증설 논의를 먼저 시작하세요. 증설이 늦어진다면 그 사이 쓸 외부 충전소(직장, 인근 공영주차장, 급속충전소)를 미리 정해 두면 불편을 줄일 수 있습니다. 계약 전 대리점에 확인할 내용은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점 질문 10가지</a>에, 보조금 신청 흐름은 <a href="/guide/how-to-apply-ev-subsidy-2026">신청 방법 7단계</a>에 있습니다.</p>
`,
    faq: [
      { q: "아파트에 충전기가 없으면 전기차를 사지 않는 게 나을까요?", a: "꼭 그렇지는 않습니다. 직장이나 가까운 공용 충전소를 정기적으로 쓸 수 있으면 운영이 가능합니다. 다만 집 충전보다 단가가 높고 이동 시간이 들어 유지비 계산이 달라지므로, 외부 충전 단가로 다시 계산해 보고 결정하세요." },
      { q: "개인 전용 충전기를 내 주차면에 달 수 있나요?", a: "관리규약상 허용되고 입주자대표회의 의결을 받으면 가능한 단지도 있지만, 주차면이 지정되지 않은 단지에서는 어렵습니다. 전기요금을 별도 계량해야 하므로 관리사무소와 먼저 협의하세요." },
      { q: "충전기 증설은 얼마나 걸리나요?", a: "단지 의결 일정, 전기 용량 여유, 지원 사업 일정에 따라 크게 다릅니다. 용량 증설이 필요하면 공사가 길어질 수 있으니 차량 계약 전에 논의를 시작하는 것이 좋습니다." },
    ],
  },
  {
    slug: "home-ev-charger-installation-support",
    title: "전기차 완속충전기 설치 지원, 신청 전에 확인할 것: 아파트·단독주택·사업장별 절차",
    description:
      "전기차를 사기 전에 집이나 직장에 충전기를 달 수 있는지부터 확인해야 합니다. 완속충전기 설치 지원 사업의 신청 주체, 아파트·단독주택·사업장별 절차와 동의 요건, 공용·비공용 차이, 신청 전 확인 순서를 정리했습니다. 지원 금액과 대상은 해당 연도 공고로 확인해야 합니다.",
    category: "혜택",
    published: "2026-10-06",
    updated: "2026-10-06",
    keywords: ["전기차 충전기 설치 지원", "완속충전기 설치 보조금", "아파트 전기차 충전기 설치", "단독주택 전기차 충전기"],
    sources: [portal, law],
    body: `
<p>전기차 보조금을 알아보는 분이 가장 늦게 확인하는 것이 충전 환경입니다. 차를 계약하고 나서야 아파트에 충전기가 부족하거나, 단독주택에 전기 용량이 모자란다는 걸 알게 되는 경우가 많습니다. 완속충전기는 차량 보조금과 별개의 사업으로 지원되고, 신청하는 사람도 구매자 본인이 아닌 경우가 대부분입니다. 이 글은 신청 주체와 절차를 중심으로 정리했으며, <strong>지원 금액·대상·기간은 연도와 지자체마다 달라 해당 공고를 반드시 확인해야 합니다.</strong></p>

<h2>차량 보조금과 충전기 지원은 다른 사업입니다</h2>
<p>전기차 구매 보조금은 대리점이 무공해차 통합누리집을 통해 지자체에 신청합니다. 충전기 설치 지원은 이와 별개로, 공용 충전기 확충 사업(환경부·한국환경공단 또는 지자체)이나 지자체 자체 사업으로 운영됩니다. 차량 보조금 대상자로 선정됐다고 충전기 지원이 자동으로 따라오지 않으며, 신청 창구와 일정도 따로입니다.</p>
<p>또 충전기 지원은 <strong>여러 사람이 함께 쓰는 공용 충전기</strong>를 중심으로 운영되는 경우가 많습니다. 개인만 쓰는 비공용(개인용) 충전기는 연도·지자체에 따라 지원하지 않거나 별도 조건을 두기도 하니, 내가 설치하려는 충전기가 어느 쪽인지부터 구분해야 합니다.</p>

<h2>주거 형태별 신청 주체와 절차</h2>
<div class="table-wrap"><table class="nowrap">
<thead><tr><th>설치 장소</th><th>신청 주체(일반적)</th><th>먼저 필요한 것</th><th>확인할 곳</th></tr></thead>
<tbody>
<tr><td>아파트(공동주택)</td><td>관리주체·입주자대표회의, 또는 충전사업자</td><td>입주자대표회의 의결, 설치 위치·전기 용량 검토</td><td>관리사무소, 공용 충전기 사업 공고</td></tr>
<tr><td>단독주택</td><td>소유자 본인</td><td>전기 용량(계약전력) 확인, 주차 공간</td><td>지자체 공고, 한국전력 고객센터</td></tr>
<tr><td>사업장·상가</td><td>건물 소유자·관리자 또는 충전사업자</td><td>소유자 동의, 개방 여부(공용 운영)</td><td>지자체·공용 충전기 사업 공고</td></tr>
<tr><td>임차 주택</td><td>소유자 동의를 받은 임차인 또는 소유자</td><td>소유자 서면 동의</td><td>지자체 공고</td></tr>
</tbody>
</table></div>
<p>표는 일반적인 흐름을 정리한 것이며, 실제 신청 자격과 서류는 해당 연도 공고가 기준입니다.</p>

<h2>아파트: 입주자대표회의 동의가 출발점</h2>
<p>아파트 주차장은 공용 공간이라 개인이 마음대로 충전기를 달 수 없습니다. 관리사무소에 문의해 이미 충전기 설치 계획이 있는지, 충전사업자와 계약돼 있는지부터 확인하세요. 아직 없다면 입주자대표회의 안건으로 올려 의결을 받아야 하고, 설치 위치(주차면 배정), 전기 용량, 요금 부과 방식을 함께 정해야 합니다.</p>
<p>공동주택에는 관련 법령에 따라 충전시설 설치 의무가 적용되는 경우가 있어, 단지 차원에서 충전사업자를 통해 공용 충전기를 설치하는 방식이 흔합니다. 이 경우 비용은 사업자와 지원 사업이 부담하고, 입주민은 사용 요금만 내는 구조가 많습니다. 개인 전용 충전기를 원한다면 단지 규약상 허용되는지, 전기요금을 어떻게 분리하는지 먼저 확인해야 합니다.</p>

<h2>단독주택: 전기 용량과 주차 위치를 먼저 확인</h2>
<p>단독주택은 소유자가 직접 결정할 수 있지만, 완속충전기는 집 전체 전기 사용량에 더해지는 부하라 <strong>계약전력이 충분한지</strong>가 핵심입니다. 부족하면 한국전력에 증설을 신청해야 하고, 그 비용과 기간이 추가로 듭니다. 충전기를 설치할 주차 공간까지 전선을 끌어올 수 있는지, 외부 설치라면 방수·방진 조건도 확인하세요.</p>
<p>단독주택용 개인 충전기에 대한 지원은 연도와 지자체에 따라 유무와 조건이 다릅니다. 지원이 없더라도 충전기 본체와 설치비, 별도 전기요금 계량(충전 전용 요금제 적용 여부)을 미리 견적 받아 두면 차량 선택과 예산 계산에 도움이 됩니다.</p>

<h2>신청 전에 확인할 순서</h2>
<ol>
<li><strong>설치 장소와 형태 정하기</strong> — 공용(여러 사람 사용)인지 비공용(개인 전용)인지, 아파트·단독주택·사업장 중 어디인지</li>
<li><strong>동의 받기</strong> — 아파트는 입주자대표회의, 임차 주택은 소유자, 사업장은 건물 관리자</li>
<li><strong>전기 용량 확인</strong> — 관리사무소 또는 한국전력에 계약전력과 증설 필요 여부 문의</li>
<li><strong>해당 연도 공고 확인</strong> — 무공해차 통합누리집 공지와 지자체 홈페이지에서 충전기 지원 사업의 대상·금액·접수 기간 확인</li>
<li><strong>설치 업체·충전사업자 견적</strong> — 지원 사업 참여 업체인지, 사후관리(고장 수리) 조건은 무엇인지 확인</li>
</ol>
<p>차량을 계약하기 전에 1~3번을 끝내 두면, 차를 받고 나서 충전 문제로 곤란해지는 일을 줄일 수 있습니다. 집에서 충전하느냐 급속충전소를 쓰느냐에 따라 유지비도 크게 달라지므로 <a href="/guide/charging-cost-and-maintenance">충전요금과 유지비 비교</a>도 함께 보세요.</p>

<h2>차량 보조금 신청 일정과 맞추기</h2>
<p>차량 보조금은 대상자 선정 후 통상 2개월 안에 출고·등록해야 합니다. 충전기 설치는 동의·용량 검토·공사에 시간이 걸리므로, 차량 계약과 동시에 충전기 준비를 시작해야 출고 시점에 맞출 수 있습니다. 아파트에서 입주자대표회의 일정이 한 달에 한 번이라면 그만큼 미리 움직여야 합니다. 차량 보조금 절차는 <a href="/guide/how-to-apply-ev-subsidy-2026">신청 방법 7단계</a>, 계약 전 확인 사항은 <a href="/guide/questions-to-ask-dealer-before-ev-contract">대리점에 물어볼 질문 10가지</a>에 정리돼 있습니다.</p>
`,
    faq: [
      { q: "전기차를 사면 충전기 설치비도 보조금으로 나오나요?", a: "차량 구매 보조금과 충전기 설치 지원은 별개 사업입니다. 충전기는 공용 충전기 확충 사업이나 지자체 사업으로 따로 신청하며, 개인 전용 충전기는 연도·지자체에 따라 지원하지 않는 경우도 있습니다. 해당 연도 공고를 확인하세요." },
      { q: "아파트에 개인 충전기를 달 수 있나요?", a: "주차장이 공용 공간이라 입주자대표회의 의결과 관리규약상 허용이 필요합니다. 단지 차원에서 충전사업자를 통해 공용 충전기를 설치하는 방식이 더 일반적이니 관리사무소에 먼저 문의하세요." },
      { q: "단독주택은 무엇부터 확인해야 하나요?", a: "계약전력이 충전기 부하를 감당할 수 있는지부터 확인하세요. 부족하면 한국전력에 증설을 신청해야 하고 비용과 기간이 추가됩니다. 그다음 지자체 공고에서 개인 충전기 지원 여부를 확인합니다." },
    ],
  },
];
