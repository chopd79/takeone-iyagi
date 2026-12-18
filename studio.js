/* ============================================================
   AI작가 이야기 · Studio 2.0
   로컬 폴더 워크플로우 — inbox / middle box / outbox
   - Chrome·Edge: File System Access API 로 실제 PC 폴더에 읽고 씀
   - 그 외: OPFS(브라우저 영구 저장) 가상 워크스페이스 + 업로드/다운로드
   ============================================================ */
(function(){
  'use strict';

  /* ---------- 상수 ---------- */
  var INBOX = 'inbox', MIDDLE = 'middle box', OUTBOX = 'outbox';
  var TEXT_EXT = /^(txt|md|markdown|mdx|csv|json|fountain|srt|vtt|rtf|ya?ml|log|text)$/i;
  var DOCS = [
    {n:1, key:'plan',      slug:'plan',      name:'기획서',        pro:false, desc:'로그라인·인물·세계관·톤을 기준값으로 확정합니다. 여기서 정한 값이 이후 모든 단계의 참조가 됩니다.'},
    {n:2, key:'synopsis',  slug:'synopsis',  name:'시놉시스',      pro:false, desc:'기획과 인박스 자료를 3~4문단 시놉시스로 확장합니다. 자료의 문장과 키워드가 실제로 반영됩니다.'},
    {n:3, key:'sequence',  slug:'sequence',  name:'시퀀스',        pro:true,  desc:'시놉시스를 8개 시퀀스로 나눠 기능과 전환점을 설계합니다. 프로 모드 전용 단계입니다.'},
    {n:4, key:'treatment', slug:'treatment', name:'트리트먼트',    pro:false, desc:'시퀀스를 1·2·3막 서술로 확장합니다. 복선의 설치와 회수 지점을 막별로 배치합니다.'},
    {n:5, key:'scenario',  slug:'scenario',  name:'시나리오(대본)', pro:false, desc:'트리트먼트를 씬 단위 대본으로 전환합니다. 확정본은 아웃박스로 보냅니다.'}
  ];
  var BIBLE0 = {
    title:'마지막 상영',
    genre:'휴먼 드라마',
    logline:'폐관을 앞둔 항구 도시 단관 극장의 주인 정우가, 30년 전 미상영 필름 한 통을 발견하면서 마지막 상영을 준비한다.',
    protag:'정우',
    partner:'미래',
    flaw:'잃어버린 시간을 되돌리려는 집착',
    setting:'1990년대 말, 항구 도시의 노후 단관 극장',
    tone:'절제된 정조 · 35mm 질감 · 대사 위주의 롱테이크'
  };

  var GENRES = {
    '휴먼 드라마': {
      logline: '폐관을 앞둔 단관 극장의 주인 {P}가, 30년 전 미상영 필름 한 통을 발견하면서 마지막 상영을 준비한다.',
      syn2: '필름 복원 작업은 기록과 {P}의 기억을 끊임없이 충돌시킨다. {A}는 {P}가 무엇을 감추고 있는지 의심하기 시작한다.',
      cue: 7,
      gist: '상실을 인정하는 방식에 대한 이야기',
      seq: [
        ['개점','폐관 통보를 받은 {P}가 마지막 상영을 준비하며 극장의 일상을 다시 연다.'],
        ['필름','창고에서 30년 전 미상영 필름이 발견되고, {A}가 복원을 맡는다.'],
        ['균열','필름 속 목소리가 잃어버린 사람의 것과 겹치며 {FLAW}가 드러난다.'],
        ['추적','{P}는 배급사와 옛 관객을 찾아다니며 필름의 출처를 캔다.'],
        ['거절','{A}가 복원 중단을 선언하고 두 사람의 신뢰가 갈라진다.'],
        ['재개','관객들이 자발적으로 모여 마지막 상영을 준비하는 공동 작업이 시작된다.'],
        ['상영','상영 당일, 필름의 마지막 장면에서 진실이 드러난다.'],
        ['소등','{P}는 극장을 닫고 남은 사람들과 다음 장면을 시작한다.']
      ],
      treat: [
        ['1막 — 개점','{SET}. {P}는 폐관 통보서를 받고도 상영 시간표를 고친다. {FLAW}가 그의 일상을 규정하고 있다는 사실이 첫 장면에서 드러난다.'],
        ['2막 — 필름','발견된 필름은 {P}와 {A}를 하나의 작업으로 묶는다. 복원이 진행될수록 기억과 기록이 어긋나고, {A}는 {P}를 신뢰하지 않기 시작한다.'],
        ['3막 — 소등','마지막 상영에서 두 사람은 각자의 방식으로 잃어버린 것을 인정한다. 극장은 닫히지만 관계는 남는다.']
      ],
      script:
'INT. 극장 상영관 — 밤\n' +
'빈 좌석 마흔 개. 스크린에는 아직 아무것도 걸리지 않았다.\n' +
'{P}가 영사실 계단을 내려온다. 손에 폐관 통보서가 들려 있다.\n' +
'{P}\n' +
'(낮게)\n' +
'오늘로 서른두 해야.\n' +
'{A}가 문가에 서 있다. 팔에 필름 통을 끼고.\n' +
'{A}\n' +
'이거, 창고 맨 안쪽에 있었어. 라벨이 없어.\n' +
'{P}는 통을 받아 든다. 뚜껑 틈으로 먼지가 떨어진다.\n' +
'\n' +
'INT. 영사실 — 새벽\n' +
'필름이 돌아간다. 화면에 {SET}의 골목이 흑백으로 흐른다.\n' +
'{P}\n' +
'(모니터를 보며)\n' +
'여기. 이 목소리.\n' +
'{A}\n' +
'아무것도 안 들려요.\n' +
'{P}\n' +
'아니. 들려.'
    },
    '범죄 스릴러': {
      logline: '{SET}에서 살인을 목격한 {P}가, 사건을 덮으려는 조직과 수사 사이에서 자신이 본 것을 증명해야 한다.',
      syn2: '수사는 {A}가 넘긴 기록에서 시작되지만, 제보자의 죽음 이후 {P}는 쫓기는 쪽이 된다. 신뢰는 매번 시험받는다.',
      cue: 9,
      gist: '증언의 대가에 대한 이야기',
      seq: [
        ['사건','{SET}에서 벌어진 살인을 {P}가 목격한다.'],
        ['신고','신고 과정에서 진술이 의심받고 사건은 축소된다.'],
        ['추적','{A}가 사건 기록을 넘기며 두 사람은 자금 흐름을 쫓는다.'],
        ['배신','내부 제보자가 죽고 {P}의 신원이 조직에 노출된다.'],
        ['압박','{FLAW}가 판단을 흐리고 {P}는 협상이라는 함정에 들어간다.'],
        ['반격','증거를 확보하기 위해 {P}와 {A}가 위험을 나눠 맡는다.'],
        ['대치','조직의 핵심 인물과 마주 앉아 거래와 고발 사이에서 선택한다.'],
        ['정리','진실은 세상에 나오지만 대가는 남는다.']
      ],
      treat: [
        ['1막 — 사건','{SET}. {P}는 평범한 하루에 목격자가 된다. 축소 수사는 그를 고립시키고, {FLAW}가 첫 판단을 흐린다.'],
        ['2막 — 추적','{A}와 손잡은 수사는 조직의 자금 흐름을 따라간다. 제보자의 죽음 이후 {P}는 쫓기는 쪽이 되고, 신뢰는 매번 시험받는다.'],
        ['3막 — 대치','고발을 택한 {P}는 증거를 공개한다. 그러나 {FLAW}가 만든 대가가 마지막에 청구된다.']
      ],
      script:
'EXT. 부두 창고 — 새벽 3시\n' +
'컨테이너 사이로 물이 떨어진다. {P}는 차 안에서 숨을 죽인다.\n' +
'굴착기 불빛. 두 남자가 바닥을 파고 있다.\n' +
'{P}\n' +
'(혼잣말)\n' +
'번호판. 저 번호판.\n' +
'{A}가 조수석에 타며 문을 닫는다.\n' +
'{A}\n' +
'찍었어?\n' +
'{P}\n' +
'찍었어. 근데 이걸 어디에 갖다 대야 하는지를 모르겠어.\n' +
'\n' +
'INT. 조사실 — 오후\n' +
'탁자 위에 증거 봉투. {A}가 장갑을 낀 채 사진을 펼친다.\n' +
'{A}\n' +
'이 사람이 마지막으로 통화한 상대가 너야.\n' +
'{P}\n' +
'그럼 나는 이제, 이 사건의 일부야.'
    },
    'SF 미스터리': {
      logline: '{SET}에서 매일 같은 12분이 반복된다는 사실을 알아챈 {P}가, 기록을 남기는 {A}와 함께 반복의 원인을 찾는다.',
      syn2: '실험은 반복의 경계를 좁히고, 동시에 누군가 이 12분을 관찰하고 있음을 드러낸다. {A}의 로그와 {P}의 기억은 서로 다르게 남는다.',
      cue: 6,
      gist: '기록과 기억이 어긋날 때의 이야기',
      seq: [
        ['반복','{P}가 같은 12분을 다시 산다.'],
        ['기록','{A}가 남긴 로그가 반복마다 달라져 있다는 것을 발견한다.'],
        ['규칙','두 사람은 경계와 예외 조건을 실험으로 좁힌다.'],
        ['침입','반복 밖에서 온 신호가 시스템에 개입한다.'],
        ['분열','{FLAW}가 반복을 붙잡으려 하고 {A}는 탈출을 택한다.'],
        ['교차','반복이 깨지며 기억이 서로 다르게 남는다.'],
        ['선택','{P}는 남을 것과 잃을 것을 계산한다.'],
        ['종료','반복이 끝나고 남은 기록이 새로운 사실을 말한다.']
      ],
      treat: [
        ['1막 — 12분','{SET}. {P}는 익숙함을 의심하지 않다가, 같은 낙하물이 세 번째 떨어지는 순간 규칙을 의심한다.'],
        ['2막 — 실험','{A}의 로그와 {P}의 기억이 어긋난다. 실험은 반복의 경계를 밝히고, 누군가 관찰하고 있음을 드러낸다.'],
        ['3막 — 종료','반복의 종료를 택한 {P}. 남겨진 기록은 {FLAW}가 무엇을 붙잡고 있었는지 증명한다.']
      ],
      script:
'INT. 관제실 — 반복 41회차\n' +
'모니터에 같은 시각이 걸려 있다. 04:12.\n' +
'{P}가 벽시계를 본다. 초침이 12분을 가리키고 멈춘다.\n' +
'{P}\n' +
'오늘은, 아까보다 3초 빨라.\n' +
'{A}가 로그를 넘긴다. 같은 문장이 스물한 번 반복되어 있다.\n' +
'{A}\n' +
'내 기록엔 네가 없어. 처음부터.\n' +
'\n' +
'EXT. 옥상 — 반복 42회차\n' +
'바람이 같은 방향으로 분다. {P}가 난간에 손을 얹는다.\n' +
'{P}\n' +
'이번엔, 끝까지 가 볼게.\n' +
'{A}\n' +
'끝이 있긴 해?'
    },
    '시대극': {
      logline: '{SET}에서 몰락한 가문의 장남 {P}가, 가문의 기록을 지키려는 {A}와 함께 사라진 문장(文帳)을 찾는다.',
      syn2: '추적은 장부와 사람을 따라간다. 협박이 가족에게 닿으면서 {FLAW}가 결정을 미루게 하고, {A}는 혼자 움직인다.',
      cue: 8,
      gist: '기록을 남기는 사람들의 이야기',
      seq: [
        ['몰락','{P}의 집안이 재산을 잃고 소문이 거리로 퍼진다.'],
        ['유물','{A}가 사라진 문장의 일부를 들고 온다.'],
        ['추적','두 사람은 옛 장부와 증인을 찾아 권력의 회계를 밝힌다.'],
        ['협박','기록을 없애려는 세력이 {P}의 가족을 압박한다.'],
        ['결단','{FLAW}가 선택을 흔들고 {P}는 가문의 이름을 건다.'],
        ['연대','상인과 하인과 서생이 각자의 이유로 기록을 지킨다.'],
        ['공개','문장이 공개되고 권력의 계산이 드러난다.'],
        ['유배','이긴 자와 잃은 자가 뒤바뀐 채 시대가 넘어간다.']
      ],
      treat: [
        ['1막 — 몰락','{SET}. {P}의 집안이 무너지고 남은 것은 문서 더미와 이름뿐이다. {A}가 가져온 문장 한 장이 사건의 시작이 된다.'],
        ['2막 — 추적','추적은 장부와 사람을 따라간다. 협박이 가족에게 닿으면서 {FLAW}가 결정을 미루게 한다.'],
        ['3막 — 공개','기록은 세상에 나오지만 시대는 {P}를 편들지 않는다. 남은 것은 {A}가 필사한 사본 한 권이다.']
      ],
      script:
'INT. 서재 — 밤\n' +
'촛불. 책장이 비어 있고 바닥에 문서가 흩어져 있다.\n' +
'{P}가 장부를 펼친다. 먹이 번진 숫자.\n' +
'{P}\n' +
'이 숫자는 곡식이 아니야. 사람이야.\n' +
'{A}가 문을 닫고 낮게 말한다.\n' +
'{A}\n' +
'그 말을 밖에서 하면, 이 집엔 아무도 남지 않습니다.\n' +
'\n' +
'EXT. 저잣거리 — 새벽\n' +
'비가 내린다. {P}가 문장을 품에 넣고 사람들 사이를 지난다.\n' +
'{A}\n' +
'(뒤에서)\n' +
'한 장만 남겨 두시오. 한 장이면 됩니다.'
    },
    '로맨스': {
      logline: '{SET}에서 10년 만에 다시 만난 {P}와 {A}가, 각자의 약속을 지키면서도 서로를 놓지 못하는 사흘을 보낸다.',
      syn2: '지난날의 약속은 두 사람이 다르게 기억하고 있다. 사흘의 동행은 가까워지지만 {FLAW}가 만든 거리는 다시 벌어진다.',
      cue: 5,
      gist: '선택의 형태가 관계를 바꾸는 이야기',
      seq: [
        ['재회','{P}와 {A}가 {SET}에서 우연히 마주친다.'],
        ['오해','지난날의 약속이 서로 다르게 기억되어 있음이 드러난다.'],
        ['동행','피치 못할 일로 사흘을 함께 보내게 된다.'],
        ['균열','{FLAW}가 두 사람 사이를 다시 벌린다.'],
        ['고백','늦은 밤, 각자의 사정이 말해진다.'],
        ['유예','남은 시간 동안 아무것도 정하지 않기로 한다.'],
        ['선택','약속과 마음이 충돌하는 순간 각자 다른 쪽을 택한다.'],
        ['이별','헤어지지만 다음 만남의 가능성만 남긴다.']
      ],
      treat: [
        ['1막 — 재회','{SET}. 재회는 우연처럼 보이지만 두 사람 모두 준비된 얼굴을 하고 있다. 지난날의 약속은 서로 다르게 기억되어 있다.'],
        ['2막 — 사흘','동행은 대화를 가까이 데려가고, {FLAW}가 만든 거리는 다시 벌어진다.'],
        ['3막 — 선택','두 사람은 서로를 위해 다른 것을 택한다. 그 선택이 관계의 형태를 바꾼다.']
      ],
      script:
'EXT. 정류장 — 밤\n' +
'막차가 떠난 뒤. 비가 막 그쳤다.\n' +
'{P}가 우산을 접는다. {A}는 차표를 손에 쥐고 있다.\n' +
'{A}\n' +
'다음 차는 한 시간 뒤야.\n' +
'{P}\n' +
'그 한 시간이면, 말할 수 있는 건 다 말해야겠네.\n' +
'{A}가 웃는다. 처음으로.\n' +
'\n' +
'INT. 편의점 앞 — 새벽\n' +
'형광등 아래 두 사람이 나란히 앉아 있다.\n' +
'{A}\n' +
'그때 내가 한 말, 기억해?\n' +
'{P}\n' +
'기억해. 다르게.'
    }
  };

  /* ---------- 유틸 ---------- */
  function $(s, r){ return (r || document).querySelector(s); }
  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  function pad2(n){ return String(n).padStart(2,'0'); }
  function hasB(w){
    if (!w) return false;
    var c = w.charCodeAt(w.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return false;
    return (c - 0xAC00) % 28 > 0;
  }
  function josa(w, withB, without){ return w + (hasB(w) ? withB : without); }
  function withParticle(word, p){
    var b = hasB(word);
    if (p === '가' || p === '이') return word + (b ? '이' : '가');
    if (p === '는' || p === '은') return word + (b ? '은' : '는');
    if (p === '를' || p === '을') return word + (b ? '을' : '를');
    if (p === '와' || p === '과') return word + (b ? '과' : '와');
    return word + p;
  }
  function fillT(str, d){
    var map = { P: d.protag || '주인공', A: d.partner || '상대역', SET: d.setting || '배경', FLAW: d.flaw || '결점' };
    var s = String(str);
    s = s.replace(/\{(P|A|SET|FLAW)\}([가는를와과이은을])/g, function(_, k, p){
      return withParticle(map[k] || '', p);
    });
    [d.protag, d.partner].filter(Boolean).forEach(function(n){
      s = s.split(n + '가').join(josa(n,'이','가'))
           .split(n + '는').join(josa(n,'은','는'))
           .split(n + '를').join(josa(n,'을','를'));
    });
    return s.replace(/\{P\}/g, map.P).replace(/\{A\}/g, map.A)
            .replace(/\{SET\}/g, map.SET).replace(/\{FLAW\}/g, map.FLAW);
  }
  function stampFile(){
    var d = new Date();
    return '' + d.getFullYear() + pad2(d.getMonth()+1) + pad2(d.getDate()) + '_' + pad2(d.getHours()) + pad2(d.getMinutes());
  }
  function stampHuman(){
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth()+1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function timeLabel(ts){
    if (!ts) return '—';
    var d = new Date(ts);
    return pad2(d.getMonth()+1) + '/' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function sizeLabel(n){
    if (n == null) return '';
    if (n < 1024) return n + 'B';
    if (n < 1024*1024) return (n/1024).toFixed(1) + 'KB';
    return (n/1024/1024).toFixed(1) + 'MB';
  }
  function extOf(name){ var m = /\.([a-z0-9]+)$/i.exec(name || ''); return m ? m[1].toLowerCase() : ''; }
  function isTextName(name){ return TEXT_EXT.test(extOf(name)); }
  function splitList(s){
    return String(s).split(/[,、·/|]/).map(function(x){ return x.trim(); }).filter(Boolean);
  }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

  var toastTimer = null;
  function toast(msg){
    var t = $('#toast'), tx = $('#toastText');
    if (!t || !tx) return;
    tx.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 4600);
  }

  /* ============================================================
     저장소 계층 — 같은 인터페이스로 실제 폴더 / OPFS / IndexedDB
     ============================================================ */
  var FS = {
    kind:'none',        // 'fs' | 'opfs' | 'idb'
    root:null,
    name:'',
    pending:null,
    supportsPicker: function(){ return typeof window.showDirectoryPicker === 'function'; },
    supportsWritable: function(){
      return (typeof FileSystemFileHandle !== 'undefined') && ('createWritable' in FileSystemFileHandle.prototype);
    },
    async boot(){
      /* 1) 이전에 연결한 PC 폴더 */
      var h = null;
      try { h = await idbGetHandle(); } catch(e){ h = null; }
      if (h){
        var perm = 'prompt';
        try { perm = await h.queryPermission({ mode:'readwrite' }); } catch(e){ perm = 'prompt'; }
        if (perm === 'granted'){
          this.root = h; this.kind = 'fs'; this.name = h.name;
          try { await this.ensure(); await refreshAll(); return; } catch(e){ /* 폴더가 사라졌으면 아래로 */ }
        } else {
          this.pending = h; this.name = h.name;
        }
      }
      /* 2) OPFS 가상 워크스페이스 */
      if (navigator.storage && navigator.storage.getDirectory && this.supportsWritable()){
        try {
          var base = await navigator.storage.getDirectory();
          var root = await base.getDirectoryHandle('iyagi-studio', { create:true });
          this.root = root; this.kind = 'opfs'; this.name = '가상 워크스페이스';
          await this.ensure();
          await refreshAll();
          return;
        } catch(e){ /* 아래 IDB 로 */ }
      }
      /* 3) IndexedDB 폴백 */
      this.kind = 'idb'; this.name = '가상 워크스페이스';
      await idbOpen();
      await this.ensure();
      await refreshAll();
    },
    async ensure(){
      if (this.kind === 'idb') return;
      for (var i = 0; i < 3; i++){
        var f = [INBOX, MIDDLE, OUTBOX][i];
        await this.root.getDirectoryHandle(f, { create:true });
      }
    },
    async list(folder){
      if (this.kind === 'idb') return idbList(folder);
      var dir = await this.root.getDirectoryHandle(folder, { create:true });
      var out = [];
      var iter = dir.entries ? dir.entries() : null;
      if (iter){
        for await (var pair of iter){ out.push(pair); }
      } else {
        for await (var handle of dir.values()){ out.push([handle.name, handle]); }
      }
      var files = [];
      for (var i = 0; i < out.length; i++){
        var name = out[i][0], h = out[i][1];
        if (!h || h.kind !== 'file') continue;
        var meta = { size:null, mtime:null };
        try { var f = await h.getFile(); meta.size = f.size; meta.mtime = f.lastModified; } catch(e){}
        files.push({ name:name, size:meta.size, mtime:meta.mtime });
      }
      files.sort(function(a,b){ return (b.mtime||0) - (a.mtime||0) || a.name.localeCompare(b.name); });
      return files;
    },
    async read(folder, name){
      if (this.kind === 'idb') return idbRead(folder + '/' + name);
      var dir = await this.root.getDirectoryHandle(folder, { create:true });
      var fh = await dir.getFileHandle(name);
      var f = await fh.getFile();
      return await f.text();
    },
    async write(folder, name, data){
      if (this.kind === 'idb'){ await idbWrite(folder + '/' + name, String(data)); return; }
      var dir = await this.root.getDirectoryHandle(folder, { create:true });
      var fh = await dir.getFileHandle(name, { create:true });
      var w = await fh.createWritable();
      if (typeof data === 'string') await w.write(new Blob([data], { type:'text/markdown;charset=utf-8' }));
      else await w.write(data);
      await w.close();
    },
    async exists(folder, name){
      var list = await this.list(folder);
      return list.some(function(f){ return f.name === name; });
    }
  };

  /* --- IndexedDB (핸들 보관 + 폴백 파일 저장소) --- */
  function idbOpen(){
    return new Promise(function(res, rej){
      var req = indexedDB.open('iyagi-studio', 2);
      req.onupgradeneeded = function(){
        var db = req.result;
        if (!db.objectStoreNames.contains('handles')) db.createObjectStore('handles');
        if (!db.objectStoreNames.contains('files')) db.createObjectStore('files');
      };
      req.onsuccess = function(){ res(req.result); };
      req.onerror = function(){ rej(req.error); };
    });
  }
  function idbPut(store, key, val){
    return idbOpen().then(function(db){
      return new Promise(function(res, rej){
        var tx = db.transaction(store, 'readwrite');
        tx.objectStore(store).put(val, key);
        tx.oncomplete = function(){ res(true); };
        tx.onerror = function(){ rej(tx.error); };
      });
    });
  }
  function idbGet(store, key){
    return idbOpen().then(function(db){
      return new Promise(function(res, rej){
        var tx = db.transaction(store, 'readonly');
        var r = tx.objectStore(store).get(key);
        r.onsuccess = function(){ res(r.result); };
        r.onerror = function(){ rej(r.error); };
      });
    });
  }
  function idbAllKeys(store){
    return idbOpen().then(function(db){
      return new Promise(function(res, rej){
        var tx = db.transaction(store, 'readonly');
        var r = tx.objectStore(store).getAllKeys();
        r.onsuccess = function(){ res(r.result || []); };
        r.onerror = function(){ rej(r.error); };
      });
    });
  }
  function idbGetHandle(){ return idbGet('handles','root'); }
  function idbSetHandle(h){ return idbPut('handles','root',h); }
  function idbClearHandle(){ return idbPut('handles','root',null); }
  function idbList(folder){
    return idbAllKeys('files').then(function(keys){
      return Promise.all(keys.filter(function(k){
        return typeof k === 'string' && k.indexOf(folder + '/') === 0;
      }).map(function(k){
        return idbGet('files', k).then(function(v){
          var text = String(v || '');
          return { name:k.slice(folder.length + 1), size:text.length, mtime:null };
        });
      }));
    });
  }
  function idbRead(key){ return idbGet('files', key).then(function(v){ return v == null ? '' : String(v); }); }
  function idbWrite(key, text){ return idbPut('files', key, text); }

  /* ============================================================
     상태
     ============================================================ */
  var PREF_KEY = 'iyagi.studio.v2';
  function loadPrefs(){
    try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch(e){ return {}; }
  }
  var prefs = loadPrefs();
  var state = {
    mode: prefs.mode || 'pro',
    stage: 1,
    bible: Object.assign({}, BIBLE0, prefs.bible || {}),
    sel: prefs.sel || {},
    files: { inbox:[], middle:[], outbox:[] },
    refs: [],
    doc: { folder:MIDDLE, name:null, text:'', dirty:false },
    busy: false,
    seeded: !!prefs.seeded
  };
  function savePrefs(){
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify({
        mode: state.mode, bible: state.bible, sel: state.sel, seeded: state.seeded
      }));
    } catch(e){}
  }

  function stageDef(n){ return DOCS.filter(function(d){ return d.n === n; })[0] || DOCS[0]; }
  function visibleDocs(){ return DOCS.filter(function(d){ return state.mode === 'pro' || !d.pro; }); }
  function docOfSlug(slug){
    return DOCS.filter(function(d){ return d.slug === slug; })[0] || null;
  }
  function docFromName(name){
    var m = /^(?:final_)?(?:(0[1-5])_)?([a-z]+)_v(\d+)_/i.exec(name || '');
    if (!m) return null;
    if (m[1]) return stageDef(parseInt(m[1], 10));
    return docOfSlug(m[2]);
  }
  function versionOf(name){
    var m = /_v(\d+)_/.exec(name || '');
    return m ? parseInt(m[1], 10) : 0;
  }
  function isFinalName(name){ return /^final_/i.test(name || ''); }

  /* ============================================================
     인박스 자료 파싱 — 실제로 읽고 반영하기 위한 최소 분석
     ============================================================ */
  var STOP = ('그리고 하지만 그러나 그래서 그러면 있는 없는 이다 한다 했다 합니다 것은 것을 수가 등이 위해 통해 대한 이런 그런 저런 사람 때는 이제 아직 다시 정말 너무 매우 모든 우리 그들 이건 그건 저건 된다 같은 다른 없이 보다 만큼 대로 때문 경우 정도 부분 생각 그것 이것 저것 여기 거기 어디 무엇 누구 언제 어떤 오늘 내일 어제 하나 둘 셋 먼저 다음 서로 함께 아마 혹시 결국 이미 바로 점점 계속').split(' ');
  function stem(w){
    return w.replace(/(으로|에서|에게|께서|부터|까지|처럼|보다|이나|라도|만큼|이란|라는|이라는|들의|의|이|가|을|를|은|는|에|로|와|과|도|만|나|며|고|서)$/,'');
  }
  function parseText(name, text){
    var t = String(text || '').replace(/\r\n?/g, '\n');
    var lines = t.split('\n').map(function(l){ return l.trim(); }).filter(Boolean);
    var headings = lines.filter(function(l){ return /^#{1,5}\s/.test(l); })
                        .map(function(l){ return l.replace(/^#+\s*/, ''); });
    var explicit = { kw:[], names:[], setting:[], logline:[], genre:[] };
    lines.forEach(function(l){
      var m = l.match(/^(?:[-*•]\s*)?([가-힣A-Za-z ]{2,10})\s*[:：]\s*(.+)$/);
      if (!m) return;
      var k = m[1].replace(/\s/g, ''), v = m[2].trim();
      if (/^(키워드|핵심키워드|kw|keywords)$/i.test(k)) explicit.kw = explicit.kw.concat(splitList(v));
      else if (/^(인물|등장인물|캐릭터)$/.test(k)) explicit.names = explicit.names.concat(splitList(v));
      else if (/^(배경|시대|공간)$/.test(k)) explicit.setting = explicit.setting.concat(v);
      else if (/^(로그라인|한줄요약)$/.test(k)) explicit.logline = explicit.logline.concat(v);
      else if (/^(장르)$/.test(k)) explicit.genre = explicit.genre.concat(v);
    });
    /* JSON 이면 문자열 값과 키워드 배열을 함께 읽는다 */
    var j = null;
    if (/^\s*[\[{]/.test(t)){ try { j = JSON.parse(t); } catch(e){ j = null; } }
    if (j){
      var walkK = function(v){
        if (v == null) return;
        if (Array.isArray(v)){ v.forEach(function(x){ if (typeof x === 'string' && x.length <= 24) explicit.kw.push(x.replace(/[."]/g,'')); }); return; }
        if (typeof v === 'object'){
          Object.keys(v).forEach(function(k2){
            if (/키워드|keyword|tag/i.test(k2)) walkK(v[k2]);
          });
        }
      };
      walkK(j);
    }
    var sentences = (t.match(/[^.!?。\n]{12,160}[.!?。]?/g) || [])
      .map(function(s){ return s.replace(/\s+/g,' ').trim(); })
      .filter(function(s){ return s.length >= 18 && s.length <= 140; });
    if (!sentences.length){
      sentences = lines.filter(function(l){ return l.length >= 12 && !/^[#{\[]/.test(l); }).slice(0, 40);
    }
    var freq = {};
    (t.match(/[가-힣]{2,10}/g) || []).forEach(function(w0){
      var w = stem(w0);
      if (w.length < 2 || STOP.indexOf(w) >= 0) return;
      freq[w] = (freq[w] || 0) + 1;
    });
    var ranked = Object.keys(freq).sort(function(a,b){ return freq[b] - freq[a] || a.length - b.length; });
    var keywords = [];
    explicit.kw.forEach(function(k){
      k = String(k).trim();
      if (k && keywords.indexOf(k) < 0) keywords.push(k);
    });
    ranked.forEach(function(k){
      if (keywords.length >= 14) return;
      if (keywords.indexOf(k) < 0 && freq[k] >= 2) keywords.push(k);
    });
    if (!keywords.length) ranked.slice(0, 8).forEach(function(k){ keywords.push(k); });
    var names = [];
    explicit.names.forEach(function(n){
      var first = String(n).split(/[(\s,·]/)[0];
      if (first && first.length <= 6 && names.indexOf(first) < 0) names.push(first);
    });
    lines.forEach(function(l){
      var m2 = l.match(/^[-*•]?\s*([가-힣]{2,4})\s*[\(（]\s*(\d{1,3})?/);
      if (m2 && m2[2]){
        var nm = m2[1];
        if (names.indexOf(nm) < 0 && nm.length >= 2) names.push(nm);
      }
    });
    return {
      name: name, chars: t.length, kind:'text',
      headings: headings.slice(0, 8),
      sentences: sentences,
      keywords: keywords.slice(0, 14),
      names: names.slice(0, 6),
      explicit: explicit
    };
  }

  function allKeywords(refs){
    var score = {}, d = state.bible;
    var skip = [d.protag, d.partner, d.genre, d.title];
    refs.forEach(function(r){
      (r.keywords || []).forEach(function(k, i){
        if (skip.indexOf(k) >= 0) return;
        score[k] = (score[k] || 0) + (i < 6 ? 2 : 1);
      });
    });
    return Object.keys(score).sort(function(a,b){ return score[b] - score[a]; });
  }
  function norm(s){ return String(s).replace(/[\s.,!?。'"“”‘’()\[\]{}·:;—–-]/g, ''); }
  function isListy(s){
    return (s.match(/[,、·]/g) || []).length >= 3 || /키워드\s*[:：]/.test(s) || /^[-*•\d]/.test(s);
  }
  function grams(s){
    var t = norm(s), g = {};
    for (var i = 0; i < t.length - 1; i++) g[t.slice(i, i + 2)] = 1;
    return Object.keys(g);
  }
  function tooClose(s, base){
    var a = norm(s), b = norm(base);
    if (!a || !b) return false;
    if (a.indexOf(b) >= 0 || b.indexOf(a) >= 0) return true;
    var ga = grams(s), gb = grams(base), hit = 0;
    if (!ga.length || !gb.length) return false;
    gb.forEach(function(k){ if (a.indexOf(k) >= 0) hit++; });
    return hit / Math.min(ga.length, gb.length) > 0.62;
  }
  function pickQuotes(refs, kws, n){
    var out = [], d = state.bible;
    refs.forEach(function(r){
      (r.sentences || []).forEach(function(s){
        if (s.length < 22 || isListy(s) || /^#/.test(s)) return;
        if (/[\"{}\[\]<>]|\\/.test(s) || /^[-*•\d]/.test(s)) return;
        if (tooClose(s, d.logline) || tooClose(s, d.setting)) return;
        var hit = 0;
        kws.slice(0, 8).forEach(function(k){ if (s.indexOf(k) >= 0) hit++; });
        if (hit >= 2) out.push({ text:s, ref:r.name, hit:hit });
      });
    });
    out.sort(function(a,b){ return b.hit - a.hit || a.text.length - b.text.length; });
    var seen = {}, picked = [];
    out.forEach(function(q){
      var key = q.text.slice(0, 24);
      if (seen[key] || picked.length >= n) return;
      seen[key] = 1; picked.push(q);
    });
    if (!picked.length){
      for (var i = 0; i < refs.length && !picked.length; i++){
        var cand = (refs[i].sentences || []).filter(function(s){
          return s.length >= 38 && !isListy(s) && !/^#/.test(s) && !tooClose(s, state.bible.logline);
        })[0];
        if (cand) picked.push({ text:cand, ref:refs[i].name, hit:0 });
      }
    }
    return picked;
  }
  function buildCtx(){
    var kws = allKeywords(state.refs);
    return {
      d: state.bible,
      g: GENRES[state.bible.genre] || GENRES['휴먼 드라마'],
      refs: state.refs,
      kw: kws,
      quotes: pickQuotes(state.refs, kws, 2),
      chars: state.refs.reduce(function(a, r){ return a + (r.chars || 0); }, 0)
    };
  }

  /* ============================================================
     문서 생성 — AI작가 '이야기' (설정 바이블 + 인박스 반영)
     ============================================================ */
  var SEQ_FN = [
    '오프닝 — 일상과 결핍을 세운다',
    '촉발 — 사건이 질서를 깬다',
    '적응 — 인물이 사건을 자기 방식으로 처리한다',
    '첫 전환 — 숨은 규칙이 드러난다',
    '중간점 — 되돌릴 수 없는 선택',
    '위기 — 신뢰가 갈라진다',
    '클라이맥스 — 대가를 치르는 대치',
    '종결 — 남은 것을 정리한다'
  ];
  var LOCS = {
    '휴먼 드라마': ['극장 상영관','영사실','필름 창고','항구 부두','복원 작업실','극장 로비','극장 옥상','상영관'],
    '범죄 스릴러': ['부두 창고','조사실','편의점 앞','주차장','검찰 청사','항구 도로','폐공장','법정'],
    'SF 미스터리': ['관제실','복도','기록 보관소','실험실','옥상 정원','지하 발전실','거주 구역','관측실']
  };
  var TIMES = ['밤','새벽','오후','저녁','낮','늦은 밤'];
  var SENSES = [
    '형광등이 두 번 깜빡인다.', '창밖에서 바람 소리가 길게 지나간다.', '손끝에 먼지가 묻는다.',
    '어딘가에서 물 떨어지는 소리.', '낡은 나무 바닥이 삐걱인다.', '화면 밖에서 발소리가 멈춘다.',
    '종이 뭉치가 책상 아래로 떨어진다.', '공기가 차갑다. 입김이 보인다.'
  ];
  var DIALOG = {
    '휴먼 드라마': [
      ['그때 일, 아직 기억해?', '기억해. 조금 다르게.'],
      ['이걸 끝내면 우리한테 뭐가 남을까.', '적어도 기록은 남아.'],
      ['네가 왜 그걸 아직 갖고 있는지 모르겠어.', '버릴 수가 없었어.'],
      ['여기서 멈추면, 다 없던 일이 돼.', '없던 일이 되게 두지는 않을 거야.'],
      ['이 목소리를 네가 어떻게 알아?', '내가 알던 사람 목소리야.'],
      ['끝나면 여기 남을 거야?', '남아야 할 이유가 있으면.']
    ],
    '범죄 스릴러': [
      ['이걸 어디에 갖다 대야 하는지 모르겠어.', '그게 네가 살아 있는 이유야.'],
      ['증언은 한 번만 바뀌면 끝이야.', '그럼 바꾸지 마.'],
      ['누가 봤어?', '나 하나면 충분해.'],
      ['이 선을 넘으면 돌아올 자리가 없어.', '돌아올 생각은 없어.'],
      ['자료를 믿어, 아니면 나를 믿어?', '지금은 자료를 믿어.'],
      ['이 사건, 누가 이기게 만들었지?', '우리가 진 쪽이지.']
    ],
    'SF 미스터리': [
      ['오늘은 아까보다 3초 빨라.', '기록에도 그렇게 남아 있어.'],
      ['네 기억과 내 로그가 달라.', '둘 중 하나는 틀린 거야.'],
      ['이 12분을 누가 보고 있는 거지?', '우리가 보고 있는 걸 수도 있어.'],
      ['끝내면 넌 남지 못해.', '남는 건 기록이면 돼.'],
      ['이 기록을 누가 처음 남겼지?', '우리 둘 중 하나야.'],
      ['또 같은 12분이야?', '아니. 이번엔 네가 먼저 말했어.']
    ]
  };
  function pickKw(ctx, i){
    if (!ctx.kw.length) return '';
    return ctx.kw[i % Math.min(ctx.kw.length, 8)];
  }
  function refLine(ctx){
    var d = ctx.d;
    return '설정 바이블 — 《' + d.title + '》 · ' + d.genre + ' · ' + d.setting + ' · ' + d.tone;
  }
  function refFooter(ctx){
    var lines = ['', '---', '생성: AI작가 이야기 · Studio 2.0 · ' + (state.mode === 'pro' ? '프로 5단계' : '무료 4단계') + ' · ' + stampHuman(), refLine(ctx)];
    if (ctx.refs.length){
      lines.push('참조: ' + ctx.refs.map(function(r){
        return 'inbox/' + r.name + ' (' + (r.chars ? r.chars.toLocaleString() : '?') + '자' + (r.keywords.length ? ' · ' + r.keywords.slice(0,4).join(', ') : '') + ')';
      }).join(' / '));
      if (ctx.kw.length) lines.push('반영 키워드: ' + ctx.kw.slice(0, 8).join(', '));
    } else {
      lines.push('참조: 인박스에 선택된 자료가 없습니다 — 설정 바이블만으로 생성했습니다.');
    }
    return lines.join('\n');
  }

  function buildPlan(ctx, ver){
    var d = ctx.d, g = ctx.g, o = [];
    o.push('# 《' + d.title + '》 기획서');
    o.push('');
    o.push('AI작가 이야기 · Studio 2.0 · v' + ver + ' · ' + stampHuman());
    o.push('');
    o.push('- 장르: ' + d.genre);
    o.push('- 포맷: 장편 시나리오 (러닝타임 95~115분)');
    o.push('- 배경: ' + d.setting);
    o.push('- 톤: ' + d.tone);
    o.push('');
    o.push('## 1. 로그라인');
    o.push('');
    o.push(d.logline || fillT(g.logline, d));
    o.push('');
    o.push('## 2. 한 줄 정의');
    o.push('');
    o.push(g.gist + '. ' + josa(d.protag, '이', '가') + ' ' + josa(d.flaw, '을', '를') + ' 대하는 방식이 이 영화의 주제입니다.');
    o.push('');
    o.push('## 3. 인물');
    o.push('');
    o.push('| 인물 | 기능 | 욕망 | 결점 · 균열 |');
    o.push('|---|---|---|---|');
    o.push('| ' + d.protag + ' | 주인공 | 잃어버린 것을 자기 손으로 되돌리려 한다 | ' + d.flaw + ' |');
    o.push('| ' + d.partner + ' | 상대역 · 거울 | 기록으로 남겨 증명하려 한다 | ' + d.protag + '의 기억을 신뢰하지 못한다 |');
    (ctx.refs.length ? refsNames(ctx) : []).forEach(function(n){
      o.push('| ' + n + ' | 자료에서 확인된 인물 | — | — |');
    });
    o.push('');
    o.push('## 4. 세계와 시간');
    o.push('');
    o.push(d.setting + '. ' + (ctx.quotes[0] ? '자료에 기록된 "' + ctx.quotes[0].text + '"라는 장면이 세계관의 기준점이 됩니다.' : '이 공간의 물성(빛, 소리, 먼지)을 장면마다 반복해 시간의 두께를 만듭니다.'));
    o.push('');
    o.push('## 5. 톤과 레퍼런스');
    o.push('');
    o.push(d.tone + '. 카메라는 인물의 손과 문턱을 먼저 잡고, 감정은 대사 뒤의 침묵에 남깁니다.');
    o.push('');
    o.push('## 6. 인박스 반영 메모');
    o.push('');
    if (!ctx.refs.length){
      o.push('- 선택된 인박스 자료가 없습니다. inbox/ 에 기획안·인물 노트를 넣고 다시 생성하면 이 항목이 채워집니다.');
    } else {
      var where = ['1막 — 도입부 배경과 인물의 일상', '2막 — 전환점의 사건', '3막 — 회수 장면', '인물의 습관과 소품'];
      ctx.refs.forEach(function(r, i){
        o.push('- 《' + r.name + '》 · ' + (r.chars ? r.chars.toLocaleString() + '자' : '메타만 인식') + (r.keywords.length ? ' · 키워드: ' + r.keywords.slice(0, 6).join(', ') : ''));
        o.push('  → 반영: ' + where[i % where.length] + (r.keywords.length ? ' — ' + r.keywords.slice(0, 2).join('·') + ' 요소' : '') + (r.headings.length ? ' / 자료의 "' + r.headings[0].slice(0,24) + '" 항목' : ''));
      });
    }
    o.push('');
    o.push('## 7. 개발 체크포인트');
    o.push('');
    o.push('- [ ] 로그라인 한 문장 검증 — 주인공·목표·장애·대가가 모두 들어갔는가');
    o.push('- [ ] 1막 30분 안에 사건이 시작되는가');
    o.push('- [ ] 복선 ' + (ctx.g.cue || 7) + '개를 설치하고 회수 지점을 트리트먼트에 표시했는가');
    o.push('- [ ] 아웃박스 확정 전, 시나리오 95분 분량(약 95~110매)을 확보했는가');
    o.push(refFooter(ctx));
    return o.join('\n');
  }
  function refsNames(ctx){
    var out = [];
    ctx.refs.forEach(function(r){
      (r.names || []).forEach(function(n){
        if (n && n !== ctx.d.protag && n !== ctx.d.partner && out.indexOf(n) < 0) out.push(n);
      });
    });
    return out.slice(0, 4);
  }

  function buildSynopsis(ctx, ver){
    var d = ctx.d, g = ctx.g, o = [];
    var q1 = ctx.quotes[0], q2 = ctx.quotes[1];
    var k1 = pickKw(ctx, 0) || '기억', k2 = pickKw(ctx, 1) || '기록', k3 = pickKw(ctx, 2) || '시간';
    o.push('# 《' + d.title + '》 시놉시스');
    o.push('');
    o.push('v' + ver + ' · ' + stampHuman() + ' · ' + d.genre + ' · ' + d.setting);
    o.push('');
    o.push('## 로그라인');
    o.push(d.logline || fillT(g.logline, d));
    o.push('');
    o.push('## 시놉시스');
    o.push('');
    o.push('《' + d.title + '》' + (hasB(d.title) ? '은' : '는') + ' ' + josa(d.setting, '을', '를') + ' 배경으로 한 ' + d.genre + '이다. '
      + fillT(g.logline, d) + ' ' + josa(d.protag, '은', '는') + ' ' + josa(d.flaw, '을', '를') + ' 안고 살아가며, 사건은 그가 익숙한 질서를 의심하는 순간 시작된다.');
    o.push('');
    o.push(d.partner + '의 등장은 ' + josa(d.protag, '에게', '에게') + ' 협력자이자 거울이다. ' + fillT(g.syn2, d)
      + ' 두 사람이 주고받는 ' + josa(k1, '에', '에') + ' 대한 해석은 끝까지 하나로 합쳐지지 않는다.');
    o.push('');
    if (q1){
      o.push('자료 《' + q1.ref + '》가 남긴 "' + q1.text + '"라는 문장은 2막의 중심 장면으로 옮겨진다. ' + josa(k3, '이', '가')
        + ' 단순한 소품이 아니라 인물이 감추고 있는 것을 드러내는 장치가 되면서, ' + d.partner
        + '의 신뢰는 무너지고 ' + d.protag + '는 자기 기억을 의심하기 시작한다.');
      o.push('');
    }
    o.push('이야기는 ' + josa(d.protag, '이', '가') + ' ' + josa(d.flaw, '을', '를') + ' 인정하는 순간 수습된다. '
      + '결말은 사건의 해결이 아니라 인물의 선택으로 남고, ' + d.tone.split('·')[0].trim() + '의 톤이 마지막 장면까지 유지된다. '
      + (q2 ? '마지막에 "' + q2.text + '"라는 문장이 회수되며 도입부의 장면이 다른 의미로 다시 읽힌다.' : '도입부의 장면이 마지막에 다른 의미로 다시 읽힌다.'));
    o.push(refFooter(ctx));
    return o.join('\n');
  }

  function buildSequence(ctx, ver){
    var d = ctx.d, g = ctx.g, o = [];
    o.push('# 《' + d.title + '》 시퀀스 설계');
    o.push('');
    o.push('v' + ver + ' · ' + stampHuman() + ' · 8 시퀀스 · 4막 구조');
    o.push('');
    o.push('| SEQ | 막 | 제목 | 기능 |');
    o.push('|---|---|---|---|');
    g.seq.forEach(function(s, i){
      o.push('| ' + pad2(i+1) + ' | ' + (i < 3 ? '1막' : i < 6 ? '2막' : '3막') + ' | ' + s[0] + ' | ' + SEQ_FN[i].split(' — ')[0] + ' |');
    });
    o.push('');
    o.push('## 시퀀스별 설계');
    o.push('');
    g.seq.forEach(function(s, i){
      o.push('### SEQ ' + pad2(i+1) + ' · ' + s[0]);
      o.push('');
      o.push('- 기능: ' + SEQ_FN[i]);
      o.push('- 내용: ' + fillT(s[1], d));
      o.push('- 소재: ' + (pickKw(ctx, i) || '장소의 물성') + (i === 1 && ctx.quotes[0] ? ' / "' + ctx.quotes[0].text.slice(0, 46) + '"' : ''));
      o.push('- 전환점: ' + turnFor(i, ctx));
      o.push('');
    });
    o.push(refFooter(ctx));
    return o.join('\n');
  }
  function turnFor(i, ctx){
    var d = ctx.d;
    var turns = [
      d.protag + '가 마지막 상영을 결정한다',
      '발견된 ' + (pickKw(ctx, 0) || '물건') + '가 사건을 연다',
      d.partner + '가 기록을 앞세워 주도권을 잡는다',
      '숨겨진 사실이 드러나 두 사람의 관계가 바뀐다',
      d.protag + '가 되돌릴 수 없는 선택을 한다',
      '신뢰가 갈라지고 협업이 중단된다',
      '대가를 치르는 대치 — 무엇을 잃을지 정해진다',
      '남은 것을 정리하고 다음 장면으로 넘긴다'
    ];
    return turns[i] || turns[7];
  }

  function buildTreatment(ctx, ver){
    var d = ctx.d, g = ctx.g, o = [];
    o.push('# 《' + d.title + '》 트리트먼트');
    o.push('');
    o.push('v' + ver + ' · ' + stampHuman() + ' · ' + d.genre + ' · 장편 (95~115분)');
    o.push('');
    var ranges = [[0,3],[3,6],[6,8]];
    g.treat.forEach(function(t, ai){
      var a = ranges[ai][0], b = ranges[ai][1];
      o.push('## ' + t[0]);
      o.push('');
      o.push(fillT(t[1], d));
      o.push('');
      for (var i = a; i < b; i++){
        var s = g.seq[i];
        o.push('· ' + s[0] + ' — ' + fillT(s[1], d) + (i === a + 1 && ai === 1 && ctx.quotes[0] ? ' 이 장면에서 "' + ctx.quotes[0].text.slice(0, 54) + '"가 시각적 기준점이 된다.' : ''));
      }
      o.push('');
    });
    o.push('## 복선 설계');
    o.push('');
    o.push('| 복선 | 설치 | 회수 |');
    o.push('|---|---|---|');
    var kws = ctx.kw.length ? ctx.kw : ['필름', '목소리', '문'];
    for (var i = 0; i < 3; i++){
      var k = kws[i] || ('복선' + (i+1));
      o.push('| ' + k + ' | 1막 — ' + (i === 0 ? '일상의 사물로 한 번 스치듯' : i === 1 ? '인물의 습관으로' : '대사 없이 화면에만') + ' | 3막 — ' + (i === 0 ? '마지막 상영 장면에서' : i === 1 ? '관계가 회복되는 순간' : '엔딩 직전 마지막 컷') + ' |');
    }
    o.push('');
    o.push('## 장면 수 배분');
    o.push('');
    o.push('- 1막: 24~28씬 / 약 30분 — ' + g.seq[0][0] + ' ~ ' + g.seq[2][0]);
    o.push('- 2막: 30~34씬 / 약 45분 — ' + g.seq[3][0] + ' ~ ' + g.seq[5][0]);
    o.push('- 3막: 16~18씬 / 약 20분 — ' + g.seq[6][0] + ' ~ ' + g.seq[7][0]);
    o.push(refFooter(ctx));
    return o.join('\n');
  }

  function buildScenario(ctx, ver){
    var d = ctx.d, g = ctx.g, o = [];
    var locs = LOCS[d.genre] || LOCS['휴먼 드라마'];
    var dialogs = DIALOG[d.genre] || DIALOG['휴먼 드라마'];
    o.push('# 《' + d.title + '》 시나리오 (초고)');
    o.push('');
    o.push('v' + ver + ' · ' + stampHuman() + ' · ' + d.genre + ' · 예상 95~110매');
    o.push('');
    o.push('※ 이 초고는 설정 바이블과 인박스 자료를 기준으로 생성되었습니다. 미들박스에 남은 이전 버전과 비교해 고쳐 쓰세요.');
    o.push('');
    /* 기준 씬: 장르 기본 대본에서 씬 단위로 분리 */
    var base = String(g.script || '').split(/\n(?=(?:INT|EXT)\.)/).map(function(s){ return s.trim(); }).filter(Boolean);
    var sceneNo = 1;
    base.forEach(function(chunk){
      var lines = chunk.split('\n');
      var head = lines.shift();
      o.push(sceneNo + '. ' + fillT(head, d));
      o.push('');
      o.push(fillT(lines.join('\n').trim(), d));
      o.push('');
      sceneNo++;
    });
    /* 시퀀스 기반 추가 씬 */
    for (var i = 2; i < g.seq.length; i++){
      var s = g.seq[i];
      var loc = locs[i % locs.length];
      var tm = TIMES[i % TIMES.length];
      var io = (i % 3 === 0) ? 'EXT' : 'INT';
      var pair = dialogs[i % dialogs.length];
      var first = i % 2 === 0 ? d.protag : d.partner;
      var second = first === d.protag ? d.partner : d.protag;
      o.push(sceneNo + '. ' + io + '. ' + loc + ' — ' + tm);
      o.push('');
      o.push(fillT(s[1], d));
      o.push('');
      o.push(SENSES[i % SENSES.length]);
      if (i === 4 && ctx.quotes[0]){
        o.push('벽에 붙은 메모 한 장. "' + ctx.quotes[0].text.slice(0, 40) + '"라고 적혀 있다.');
      } else if (i === 3 && ctx.kw.length){
        o.push('책상 위에 ' + josa(ctx.kw[0], '이', '가') + ' 놓여 있다. 손때가 묻어 있다.');
      }
      o.push('');
      o.push(first);
      o.push(first === d.protag ? '(낮게)' : '(조용히)');
      o.push(pair[0]);
      o.push('');
      o.push(second);
      o.push(pair[1]);
      o.push('');
      o.push('CUT TO:');
      o.push('');
      sceneNo++;
    }
    o.push(sceneNo + '. INT. ' + locs[0] + ' — 새벽');
    o.push('');
    o.push('스크린이 켜진다. ' + josa(d.protag, '이', '가') + ' 마지막 상영의 시작을 알린다. 좌석은 절반만 차 있다.');
    o.push('');
    o.push(d.partner);
    o.push('준비됐어요.');
    o.push('');
    o.push(d.protag);
    o.push('응. 이제 시작하자.');
    o.push('');
    o.push('FADE OUT.');
    o.push('');
    o.push('THE END.');
    o.push(refFooter(ctx));
    return o.join('\n');
  }

  var BUILDERS = { plan:buildPlan, synopsis:buildSynopsis, sequence:buildSequence, treatment:buildTreatment, scenario:buildScenario };

  /* ============================================================
     폴더 갱신 · 파일 조작
     ============================================================ */
  async function refreshAll(){
    if (FS.kind === 'none') return;
    try {
      var res = await Promise.all([FS.list(INBOX), FS.list(MIDDLE), FS.list(OUTBOX)]);
      state.files = { inbox:res[0], middle:res[1], outbox:res[2] };
    } catch(e){
      toast('폴더를 읽지 못했습니다: ' + (e && e.message ? e.message : e));
      return;
    }
    renderAll();
  }

  async function loadRefs(){
    var names = Object.keys(state.sel).filter(function(n){ return state.sel[n]; });
    var refs = [];
    for (var i = 0; i < names.length; i++){
      var name = names[i];
      var entry = state.files.inbox.filter(function(f){ return f.name === name; })[0];
      if (!entry) continue;
      if (!isTextName(name)){
        refs.push({ name:name, chars:0, kind:'bin', keywords:[], sentences:[], names:[], headings:[] });
        continue;
      }
      try {
        var text = await FS.read(INBOX, name);
        var parsed = parseText(name, text);
        refs.push(parsed);
      } catch(e){
        refs.push({ name:name, chars:0, kind:'bin', keywords:[], sentences:[], names:[], headings:[] });
      }
    }
    state.refs = refs;
    renderRefs();
  }

  function baseSlug(){
    var doc = docFromName(state.doc.name || '');
    return (doc || stageDef(state.stage)).slug;
  }
  function folderKey(folder){
    return folder === MIDDLE ? 'middle' : (folder === OUTBOX ? 'outbox' : 'inbox');
  }
  function nextName(slug, folder, prefixFinal){
    var doc = docOfSlug(slug);
    var pre = (prefixFinal ? 'final_' : pad2(doc ? doc.n : 1) + '_') + slug + '_v';
    var re = new RegExp('^' + pre.replace(/[.*+?^${}()|[\]\\]/g,'\\$&') + '(\\d+)_');
    var max = 0;
    (state.files[folderKey(folder)] || []).forEach(function(f){
      var m = re.exec(f.name);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    return pre + pad2(max + 1) + '_' + stampFile() + '.md';
  }

  async function generate(){
    if (state.busy) return;
    var st = stageDef(state.stage);
    if (state.mode === 'free' && st.pro){ toast('03 시퀀스는 프로 모드 전용입니다.'); return; }
    if (state.doc.dirty && !confirm('편집 중인 내용이 있습니다. 새로 생성하면 지금 내용은 저장되지 않습니다. 계속할까요?')) return;
    state.busy = true;
    renderTools();
    var btn = $('#tGen');
    if (btn) btn.textContent = '인박스 ' + state.refs.length + '건을 읽는 중…';
    await sleep(360);
    try {
      var ctx = buildCtx();
      var name = nextName(st.slug, MIDDLE, false);
      var ver = String(versionOf(name)).padStart(2,'0');
      var text = BUILDERS[st.slug](ctx, ver);
      if (btn) btn.textContent = '미들박스에 저장 중…';
      await sleep(220);
      await FS.write(MIDDLE, name, text);
      state.doc = { folder:MIDDLE, name:name, text:text, dirty:false };
      await refreshAll();
      toast('생성 완료 · middle box/' + name + (state.refs.length ? ' (인박스 ' + state.refs.length + '건 반영)' : ' (인박스 자료 없음)'));
    } catch(e){
      toast('생성에 실패했습니다: ' + (e && e.message ? e.message : e));
    } finally {
      state.busy = false;
      renderTools();
    }
  }

  async function saveNewVersion(){
    var text = $('#editor').value;
    if (!text.trim()){ toast('저장할 내용이 없습니다.'); return; }
    var slug = baseSlug();
    var name = nextName(slug, MIDDLE, false);
    try {
      await FS.write(MIDDLE, name, text);
      state.doc = { folder:MIDDLE, name:name, text:text, dirty:false };
      await refreshAll();
      toast('새 버전 저장 · middle box/' + name);
    } catch(e){ toast('저장하지 못했습니다: ' + (e && e.message ? e.message : e)); }
  }

  async function overwrite(){
    if (!state.doc.name || state.doc.folder !== MIDDLE){ toast('미들박스의 파일을 열었을 때만 원본을 덮어쓸 수 있습니다. 새 버전으로 저장해 주세요.'); return; }
    var text = $('#editor').value;
    if (!confirm('middle box/' + state.doc.name + ' 을(를) 지금 내용으로 덮어씁니다. 이전 내용은 남지 않습니다. 계속할까요?')) return;
    try {
      await FS.write(MIDDLE, state.doc.name, text);
      state.doc.text = text; state.doc.dirty = false;
      await refreshAll();
      toast('원본 덮어쓰기 완료 · ' + state.doc.name);
    } catch(e){ toast('덮어쓰지 못했습니다: ' + (e && e.message ? e.message : e)); }
  }

  async function finalize(){
    var text = $('#editor').value;
    if (!text.trim()){ toast('확정할 내용이 없습니다.'); return; }
    var slug = baseSlug();
    var name = nextName(slug, OUTBOX, true);
    try {
      await FS.write(OUTBOX, name, text);
      await refreshAll();
      toast('아웃박스로 확정 · outbox/' + name);
    } catch(e){ toast('확정 저장에 실패했습니다: ' + (e && e.message ? e.message : e)); }
  }

  function download(){
    var text = $('#editor').value;
    var name = state.doc.name || (stageDef(state.stage).slug + '_draft.md');
    try {
      var blob = new Blob([text], { type:'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); }, 1500);
      toast('다운로드 · ' + name);
    } catch(e){ toast('다운로드하지 못했습니다.'); }
  }

  async function openFile(folder, name){
    if (state.doc.dirty && !confirm('편집 중인 내용이 저장되지 않았습니다. 다른 파일을 열까요?')) return;
    try {
      var text = await FS.read(folder, name);
      var doc = docFromName(name);
      if (doc) state.stage = doc.n;
      state.doc = { folder:folder, name:name, text:text, dirty:false };
      renderAll();
      toast((folder === OUTBOX ? 'outbox/' : 'middle box/') + name + ' 열기');
    } catch(e){ toast('파일을 열지 못했습니다: ' + (e && e.message ? e.message : e)); }
  }

  async function openStage(n){
    var doc = stageDef(n);
    if (state.doc.dirty && !confirm('편집 중인 내용이 저장되지 않았습니다. 다른 단계로 이동할까요?')) return;
    state.stage = n;
    var latest = null, latestV = -1;
    state.files.middle.forEach(function(f){
      var d2 = docFromName(f.name);
      if (!d2 || d2.slug !== doc.slug) return;
      var v = versionOf(f.name);
      if (v > latestV){ latestV = v; latest = f; }
    });
    if (latest){
      try {
        var text = await FS.read(MIDDLE, latest.name);
        state.doc = { folder:MIDDLE, name:latest.name, text:text, dirty:false };
      } catch(e){ state.doc = { folder:MIDDLE, name:null, text:'', dirty:false }; }
    } else {
      state.doc = { folder:MIDDLE, name:null, text:'', dirty:false };
    }
    renderAll();
  }

  async function connect(){
    if (FS.pending && FS.kind !== 'fs'){
      try {
        var p = await FS.pending.requestPermission({ mode:'readwrite' });
        if (p === 'granted'){
          FS.root = FS.pending; FS.kind = 'fs'; FS.name = FS.pending.name;
          await FS.ensure(); await idbSetHandle(FS.pending);
          FS.pending = null;
          await refreshAll(); renderBar();
          toast('프로젝트 폴더 다시 연결 · ' + FS.name);
          return;
        }
      } catch(e){}
    }
    if (!FS.supportsPicker()){
      toast('이 브라우저는 폴더 직접 쓰기를 지원하지 않습니다. Chrome·Edge 데스크톱에서 시도해 주세요. 지금은 가상 워크스페이스로 동작합니다.');
      return;
    }
    try {
      var h = await window.showDirectoryPicker({ id:'iyagi-studio', mode:'readwrite', startIn:'documents' });
      FS.root = h; FS.kind = 'fs'; FS.name = h.name; FS.pending = null;
      await FS.ensure();
      await idbSetHandle(h);
      await refreshAll(); renderBar();
      toast('프로젝트 폴더 연결 · ' + h.name + ' (inbox / middle box / outbox)');
    } catch(e){
      if (e && e.name === 'AbortError') return;
      toast('폴더를 연결하지 못했습니다: ' + (e && e.message ? e.message : e));
    }
  }

  async function disconnect(){
    if (!FS.kind || FS.kind === 'fs'){
      FS.root = null; FS.kind = 'none'; FS.name = ''; FS.pending = null;
      try { await idbClearHandle(); } catch(e){}
      toast('폴더 연결을 해제했습니다.');
      await FS.boot();
      renderAll();
    }
  }

  /* ============================================================
     자료 넣기
     ============================================================ */
  async function addText(name, body){
    var fname = name.trim() || ('자료_' + stampFile() + '.md');
    if (!/\.(md|txt|markdown)$/i.test(fname)) fname += '.md';
    await FS.write(INBOX, fname, body);
    state.sel[fname] = true; savePrefs();
    await refreshAll(); await loadRefs();
    toast('inbox에 저장 · ' + fname);
  }
  async function addFiles(fileList){
    var n = 0;
    for (var i = 0; i < fileList.length; i++){
      var f = fileList[i];
      try {
        if (isTextName(f.name)){
          var text = await f.text();
          await FS.write(INBOX, f.name, text);
        } else {
          await FS.write(INBOX, f.name, f);
        }
        state.sel[f.name] = true; n++;
      } catch(e){ /* 개별 실패는 건너뜀 */ }
    }
    savePrefs();
    await refreshAll(); await loadRefs();
    toast(n + '개 파일을 inbox에 넣었습니다' + (n ? '' : ' — 지원하지 않는 형식일 수 있습니다'));
  }

  /* ============================================================
     예시 자료 (가상 워크스페이스 첫 실행)
     ============================================================ */
  var SAMPLE = [
    ['기획안_마지막상영.md',
'# 《마지막 상영》 기획안\n\n작성 2026-12-11 · 하은컴퍼니 기획개발팀\n\n## 로그라인\n폐관을 앞둔 항구 도시의 단관 극장 주인 정우가, 30년 전 미상영 필름 한 통을 발견하면서 마지막 상영을 준비한다.\n\n## 기획 의도\n단관 극장이 사라지는 풍경을 다큐멘터리로만 다루는 데 지쳤다. 이 이야기는 극장의 소멸이 아니라, 무엇을 남기고 무엇을 보내줄 것인가에 대한 드라마다. 1990년대 말 항구 도시의 겨울, 필름을 만지던 사람들의 손을 클로즈업으로 잡고 싶다.\n\n## 인물\n- 정우(55, 극장 주인) — 30년 동안 같은 자리에서 영사를 했다. 잃어버린 시간을 되돌리려는 집착이 결점.\n- 미래(34, 영화과 출신 복원 담당) — 기록을 믿는 사람. 정우의 기억을 의심한다.\n- 순철(60, 배급사 직원) — 필름의 출처를 아는 유일한 사람.\n\n## 배경\n1990년대 말, 항구 도시의 노후 단관 극장. 스크린 1개, 좌석 240석, 영사실 계단.\n\n## 키워드\n단관극장, 필름복원, 폐관, 항구, 12월, 마지막상영, 기억, 기록\n\n## 참고\n- 부산 지역 단관극장 3곳 현장 조사 (2026-11)\n- 35mm 필름 복원 작업기 다큐멘터리 〈필름의 시간〉'],
    ['인물노트_정우와_미래.txt',
'인물 노트 — 정우 / 미래\n\n키워드: 손, 영사기, 먼지, 겨울, 침묵, 고백\n\n정우\n- 대사가 적은 사람. 대신 손이 먼저 움직인다. 영사기 렌즈를 닦는 동작이 습관.\n- 아내는 1997년에 떠났다. 그 사실을 이야기 안에서 직접 말하지 않는다.\n- 마지막 상영이 끝난 뒤 극장 문을 잠그는 장면을 엔딩으로 잡고 싶다.\n\n미래\n- 복원 장비를 다루는 속도가 빠르다. 정우의 기억을 신뢰하지 않지만 존중한다.\n- 필름 속 목소리가 정우의 아내 것일 수 있다는 걸 먼저 알아차린다.\n\n관계\n- 두 사람은 협력자이자 거울. 2막에서 신뢰가 갈라지고 3막에서 다시 만난다.'],
    ['참고_단관극장_현장조사.json',
'{\n  "조사": "항구 도시 단관극장 현장 조사",\n  "일자": "2026-11-22",\n  "키워드": ["단관극장", "영사실", "필름창고", "좌석 240석", "겨울"],\n  "극장": [\n    {"이름": "제일극장", "개관": 1968, "폐관": 2003, "좌석": 240, "특징": "영사실 계단이 좁고 나무 바닥"},\n    {"이름": "항도극장", "개관": 1971, "폐관": 2001, "좌석": 180, "특징": "필름 창고에 라벨 없는 통이 30개 넘게 남아 있었다"}\n  ],\n  "메모": "폐관 공고가 붙은 날에도 상영 시간표를 고치는 주인이 있었다. 겨울 저녁 상영관의 공기는 기름 냄새가 났다."\n}']
  ];
  async function seedSample(silent){
    var wrote = 0;
    for (var i = 0; i < SAMPLE.length; i++){
      var name = SAMPLE[i][0];
      if (await FS.exists(INBOX, name)) continue;
      await FS.write(INBOX, name, SAMPLE[i][1]);
      state.sel[name] = true; wrote++;
    }
    state.seeded = true; savePrefs();
    await refreshAll(); await loadRefs();
    if (!silent) toast(wrote ? '예시 자료 ' + wrote + '개를 inbox에 넣었습니다' : '예시 자료가 이미 들어 있습니다');
  }

  /* ============================================================
     렌더
     ============================================================ */
  function renderBar(){
    var title = $('#fsTitle'), sub = $('#fsSub'), icon = $('#fsIcon');
    var chip = $('#projChip'), projName = $('#projName'), projPath = $('#projPath');
    var btnConnect = $('#btnConnect'), btnSample = $('#btnSample'), btnDisc = $('#btnDisconnect');
    if (!title) return;
    var kindLabel, chipHTML;
    if (FS.kind === 'fs'){
      title.textContent = '프로젝트 폴더 연결됨 — ' + FS.name;
      sub.textContent = 'PC 폴더에 직접 씁니다 · inbox / middle box / outbox 준비됨';
      kindLabel = '직접 쓰기';
      chipHTML = '<span class="chip ok">폴더 직접 쓰기</span>';
      if (icon) icon.classList.add('live');
      if (btnConnect){ btnConnect.textContent = '다른 폴더 연결'; }
      if (btnSample) btnSample.hidden = true;
      if (btnDisc) btnDisc.hidden = false;
    } else if (FS.kind === 'opfs' || FS.kind === 'idb'){
      title.textContent = FS.pending ? '폴더 재연결이 필요합니다 — ' + FS.pending.name : '가상 워크스페이스에서 작업 중';
      sub.textContent = FS.pending
        ? '이전에 연결한 PC 폴더의 쓰기 권한이 만료되었습니다. [폴더 다시 연결]을 눌러 허용해 주세요.'
        : '브라우저에 파일을 보관합니다 · Chrome·Edge 데스크톱에서 프로젝트 폴더를 연결하면 PC에 바로 저장됩니다';
      kindLabel = '가상';
      chipHTML = '<span class="chip">브라우저 가상 저장</span>';
      if (icon) icon.classList.remove('live');
      if (btnConnect){ btnConnect.textContent = FS.pending ? '폴더 다시 연결' : '프로젝트 폴더 연결'; }
      if (btnSample) btnSample.hidden = false;
      if (btnDisc) btnDisc.hidden = true;
    } else {
      title.textContent = '저장소를 준비하지 못했습니다';
      sub.textContent = '브라우저 저장소를 사용할 수 없습니다. 시크릿 모드를 해제하거나 Chrome·Edge에서 다시 열어 주세요.';
      chipHTML = '<span class="chip warn">저장 불가</span>';
    }
    if (projName) projName.textContent = FS.kind === 'fs' ? FS.name : (FS.pending ? FS.pending.name : '가상 워크스페이스');
    if (projPath) projPath.textContent = FS.kind === 'fs' ? 'PC 폴더 · ' + FS.name + ' / inbox · middle box · outbox' : (FS.pending ? '이전 연결 폴더 · 권한 만료' : '브라우저 가상 워크스페이스 (OPFS)');
    if (chip) chip.outerHTML = chipHTML.replace('<span class="chip', '<span id="projChip" class="chip');
    if (FS.pending || FS.kind === 'fs'){ /* noop */ }
    void kindLabel;
  }

  function renderFolders(){
    var box = $('#folderList');
    if (!box) return;
    var html = '';
    /* INBOX */
    html += '<div class="fcard in" id="inboxCard">' +
      '<div class="fcard-h"><span class="nm">Inbox</span><span class="ct">' + state.files.inbox.length + ' files</span></div>' +
      '<p class="fhint">넣은 자료를 ‘이야기’가 읽습니다. 체크한 파일만 집필에 반영됩니다.</p>';
    if (state.files.inbox.length){
      html += '<ul class="flist">' + state.files.inbox.map(function(f){
        var on = !!state.sel[f.name];
        var txt = isTextName(f.name);
        return '<li><button class="fitem' + (on ? ' on' : '') + '" data-inbox="' + esc(f.name) + '" title="' + esc(f.name) + '">' +
          '<input class="cbx" type="checkbox"' + (on ? ' checked' : '') + ' tabindex="-1" aria-hidden="true">' +
          '<span class="nm">' + esc(f.name) + '</span>' +
          '<span class="tag ' + (txt ? 'txt' : 'bin') + '">' + (txt ? 'TXT' : extOf(f.name).toUpperCase() || 'BIN') + '</span>' +
          '<span class="mt">' + sizeLabel(f.size) + '</span></button></li>';
      }).join('') + '</ul>';
    } else {
      html += '<div class="empty">자료가 없습니다 — 파일을 끌어다 놓거나 아래 버튼으로 넣으세요.</div>';
    }
    html += '<div class="fcard-actions">' +
      '<button class="mini-btn" data-act="upload">파일 업로드</button>' +
      '<button class="mini-btn" data-act="paste">텍스트 붙여넣기</button>' +
      (state.files.inbox.length ? '<button class="mini-btn" data-act="clearsel">선택 해제</button>' : '') +
      '</div></div>';

    /* MIDDLE BOX */
    html += '<div class="fcard mid">' +
      '<div class="fcard-h"><span class="nm">Middle box</span><span class="ct">' + state.files.middle.length + ' vers</span></div>' +
      '<p class="fhint">생성·수정본이 버전별로 쌓입니다. 파일을 누르면 에디터에서 바로 열립니다.</p>';
    if (state.files.middle.length){
      html += '<ul class="flist">' + state.files.middle.slice(0, 40).map(function(f){
        var open = state.doc && state.doc.name === f.name && state.doc.folder === MIDDLE;
        return '<li><button class="fitem' + (open ? ' open' : '') + '" data-open="' + esc(MIDDLE) + '|' + esc(f.name) + '" title="' + esc(f.name) + '">' +
          '<span class="tag">v' + pad2(versionOf(f.name)) + '</span>' +
          '<span class="nm">' + esc(f.name) + '</span>' +
          '<span class="mt">' + timeLabel(f.mtime) + '</span></button></li>';
      }).join('') + '</ul>';
    } else {
      html += '<div class="empty">아직 버전이 없습니다 — [이야기에게 생성]을 누르면 여기에 쌓입니다.</div>';
    }
    html += '</div>';

    /* OUTBOX */
    html += '<div class="fcard out">' +
      '<div class="fcard-h"><span class="nm">Outbox</span><span class="ct">' + state.files.outbox.length + ' finals</span></div>' +
      '<p class="fhint">확정본이 나가는 곳. final_ 파일은 제작사·작가에게 그대로 전달할 수 있습니다.</p>';
    if (state.files.outbox.length){
      html += '<ul class="flist">' + state.files.outbox.slice(0, 40).map(function(f){
        var open = state.doc && state.doc.name === f.name && state.doc.folder === OUTBOX;
        return '<li><button class="fitem' + (open ? ' open' : '') + '" data-open="' + esc(OUTBOX) + '|' + esc(f.name) + '" title="' + esc(f.name) + '">' +
          '<span class="tag txt">FINAL</span>' +
          '<span class="nm">' + esc(f.name.replace(/^final_/,'')) + '</span>' +
          '<span class="mt">' + timeLabel(f.mtime) + '</span></button></li>';
      }).join('') + '</ul>';
    } else {
      html += '<div class="empty">확정본이 없습니다 — 시나리오를 마치고 [아웃박스로 확정]을 누르세요.</div>';
    }
    html += '</div>';

    box.innerHTML = html;

    box.querySelectorAll('[data-inbox]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var name = btn.getAttribute('data-inbox');
        state.sel[name] = !state.sel[name];
        savePrefs();
        renderFolders();
        loadRefs();
      });
    });
    box.querySelectorAll('[data-open]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var v = btn.getAttribute('data-open').split('|');
        openFile(v[0], v[1]);
      });
    });
    box.querySelectorAll('[data-act]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var act = btn.getAttribute('data-act');
        if (act === 'upload'){ $('#fileInput').click(); }
        else if (act === 'paste'){ openPaste(); }
        else if (act === 'clearsel'){
          Object.keys(state.sel).forEach(function(k){ state.sel[k] = false; });
          savePrefs(); renderFolders(); loadRefs();
        }
      });
    });
    /* 드래그 앤 드롭 */
    var card = $('#inboxCard');
    if (card){
      ['dragenter','dragover'].forEach(function(ev){
        card.addEventListener(ev, function(e){ e.preventDefault(); card.classList.add('dropon'); });
      });
      ['dragleave','dragend'].forEach(function(ev){
        card.addEventListener(ev, function(){ card.classList.remove('dropon'); });
      });
      card.addEventListener('drop', function(e){
        e.preventDefault(); card.classList.remove('dropon');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
      });
    }
  }

  function renderStages(){
    var box = $('#stageList');
    if (!box) return;
    var vs = visibleDocs();
    var cnt = $('#stageCount');
    if (cnt) cnt.textContent = vs.length + ' / 5';
    box.innerHTML = vs.map(function(s){
      var on = state.stage === s.n;
      var latest = null, lv = -1;
      state.files.middle.forEach(function(f){
        var d2 = docFromName(f.name);
        if (!d2 || d2.slug !== s.slug) return;
        var v = versionOf(f.name);
        if (v > lv){ lv = v; latest = f; }
      });
      var meta = latest ? ('v' + pad2(lv) + ' · ' + timeLabel(latest.mtime)) : '미생성';
      return '<button class="stage' + (on ? ' on' : '') + (latest ? ' done' : '') + '" data-stage="' + s.n + '" aria-pressed="' + on + '">' +
        '<span class="n">' + pad2(s.n) + '</span>' +
        '<span class="b"><span class="t">' + s.name + '</span><span class="m">' + meta + '</span></span>' +
        '<span class="s">' + (latest ? '열기' : '생성') + '</span></button>';
    }).join('');
    box.querySelectorAll('.stage').forEach(function(btn){
      btn.addEventListener('click', function(){
        var n = parseInt(btn.getAttribute('data-stage'), 10);
        openStage(n);
      });
    });
  }

  function renderTabs(){
    var box = $('#docTabs');
    if (!box) return;
    box.innerHTML = visibleDocs().map(function(s){
      var on = state.stage === s.n;
      var has = state.files.middle.some(function(f){
        var d2 = docFromName(f.name); return d2 && d2.slug === s.slug;
      });
      return '<button class="tab' + (on ? ' on' : '') + (has ? ' done' : '') + '" data-tab="' + s.n + '" role="tab" aria-selected="' + on + '">' +
        '<span class="n">' + pad2(s.n) + '</span>' + s.name + '<span class="st"></span></button>';
    }).join('');
    box.querySelectorAll('[data-tab]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var n = parseInt(btn.getAttribute('data-tab'), 10);
        if (n === state.stage) return;
        openStage(n);
      });
    });
  }

  function renderMeta(){
    var box = $('#docMeta');
    if (!box) return;
    var st = stageDef(state.stage);
    var docName = state.doc.name;
    var pathHtml;
    if (docName){
      pathHtml = '<span class="docpath">' + (state.doc.folder === OUTBOX ? 'outbox' : 'middle box') + '/' + esc(docName) + '</span>';
    } else {
      pathHtml = '<span class="docpath sup">middle box/' + pad2(st.n) + '_' + st.slug + '_v??_' + stampFile() + '.md · 미생성</span>';
    }
    var stat = '';
    if (docName){
      var v = versionOf(docName);
      stat = '<span class="meta-note">v' + pad2(v) + ' · ' + (state.doc.dirty ? '편집됨(저장 전)' : '저장됨') + '</span>';
    } else {
      stat = '<span class="meta-note">' + st.desc + '</span>';
    }
    box.innerHTML = pathHtml + stat;
  }

  function renderTools(){
    var box = $('#docTools');
    if (!box) return;
    var st = stageDef(state.stage);
    var text = $('#editor') ? $('#editor').value : state.doc.text;
    var hasText = !!(text && text.trim());
    var canOver = !!(state.doc.name && state.doc.folder === MIDDLE);
    box.innerHTML =
      '<button class="tbtn primary" id="tGen" type="button"' + (state.busy ? ' disabled' : '') + '>✦ 이야기에게 생성 <span class="k">AI</span></button>' +
      '<button class="tbtn" id="tNew" type="button"' + (hasText ? '' : ' disabled') + '>새 버전으로 저장 <span class="k">v+1</span></button>' +
      '<button class="tbtn" id="tOver" type="button"' + (canOver ? '' : ' disabled') + '>원본 덮어쓰기</button>' +
      '<button class="tbtn final" id="tFinal" type="button"' + (hasText ? '' : ' disabled') + '>아웃박스로 확정</button>' +
      '<button class="tbtn" id="tDl" type="button">다운로드</button>';
    var bind = function(id, fn){
      var el = $('#' + id);
      if (el) el.addEventListener('click', fn);
    };
    bind('tGen', generate);
    bind('tNew', saveNewVersion);
    bind('tOver', overwrite);
    bind('tFinal', finalize);
    bind('tDl', download);
  }

  function renderEditor(){
    var ed = $('#editor');
    if (!ed) return;
    ed.value = state.doc.text || '';
    updateStats();
  }

  function updateStats(){
    var ed = $('#editor');
    if (!ed) return;
    var t = ed.value;
    var chars = t.length;
    var words = t.trim() ? t.trim().split(/\s+/).length : 0;
    var st = $('#edStats'); if (st) st.textContent = chars.toLocaleString() + '자 · ' + words.toLocaleString() + '단어';
    var sd = $('#edState');
    if (sd){
      if (state.doc.dirty){ sd.className = 'dirty'; sd.textContent = '● 편집됨 — 저장 필요'; }
      else if (state.doc.name){ sd.className = 'saved'; sd.textContent = '✓ 저장됨 · ' + state.doc.name; }
      else { sd.className = ''; sd.textContent = '새 문서'; }
    }
    var f = $('#edFile');
    if (f) f.textContent = state.doc.name ? ((state.doc.folder === OUTBOX ? 'outbox/' : 'middle box/') + state.doc.name) : '—';
  }

  function renderRefs(){
    var box = $('#refPanel');
    if (!box) return;
    var d = state.bible;
    var total = state.refs.reduce(function(a,r){ return a + (r.chars||0); }, 0);
    var html = '';
    html += '<details class="bib" id="bibBox">' +
      '<summary><span class="bib-t">설정 바이블</span><span class="bib-s">생성 기준값 · 고치면 다음 생성부터 반영</span></summary>' +
      '<div class="bib-grid">' +
        '<label><span>작품명</span><input data-b="title" value="' + esc(d.title) + '"></label>' +
        '<label><span>장르</span><select data-b="genre">' + Object.keys(GENRES).map(function(k){
          return '<option' + (k === d.genre ? ' selected' : '') + '>' + esc(k) + '</option>';
        }).join('') + '</select></label>' +
        '<label class="wide"><span>로그라인</span><textarea data-b="logline" rows="2">' + esc(d.logline) + '</textarea></label>' +
        '<label><span>주인공</span><input data-b="protag" value="' + esc(d.protag) + '"></label>' +
        '<label><span>상대역</span><input data-b="partner" value="' + esc(d.partner) + '"></label>' +
        '<label class="wide"><span>결점·욕망</span><input data-b="flaw" value="' + esc(d.flaw) + '"></label>' +
        '<label><span>배경</span><input data-b="setting" value="' + esc(d.setting) + '"></label>' +
        '<label><span>톤</span><input data-b="tone" value="' + esc(d.tone) + '"></label>' +
      '</div>' +
    '</details>';
    html += '<div class="refbox-h">인박스 참조 · <b>' + state.refs.length + '건 · ' + total.toLocaleString() + '자</b>' +
      (state.refs.length ? '' : '<span>— 선택된 자료가 없어 설정 바이블만으로 생성됩니다</span>') + '</div>';
    if (state.refs.length){
      html += state.refs.map(function(r){
        if (r.kind === 'bin'){
          return '<div class="row"><span class="nm">' + esc(r.name) + '</span><span class="kw">텍스트가 아니어서 목록·메타만 인식했습니다. .md/.txt로 변환해 넣으면 본문이 반영됩니다.</span></div>';
        }
        return '<div class="row"><span class="nm">' + esc(r.name) + '</span><span class="kw">' + (r.chars ? r.chars.toLocaleString() + '자' : '') +
          (r.keywords.length ? ' · <em>' + esc(r.keywords.slice(0, 7).join(', ')) + '</em>' : '') +
          (r.names.length ? ' · 인물: ' + esc(r.names.slice(0,3).join(', ')) : '') + '</span></div>';
      }).join('');
    } else {
      html += '<div class="none">inbox에서 자료를 체크하면 <b>실제 본문을 읽어</b> 시놉시스·트리트먼트에 반영합니다.</div>';
    }
    box.innerHTML = html;
    box.querySelectorAll('[data-b]').forEach(function(el){
      el.addEventListener('input', function(){
        state.bible[el.getAttribute('data-b')] = el.value;
        savePrefs();
        renderTabs();
      });
      el.addEventListener('change', function(){
        state.bible[el.getAttribute('data-b')] = el.value;
        savePrefs();
      });
    });
  }

  function renderVersions(){
    var box = $('#versionPanel');
    if (!box) return;
    var items = [];
    state.files.middle.forEach(function(f){
      var d2 = docFromName(f.name);
      items.push({ folder:MIDDLE, name:f.name, doc:d2, v:versionOf(f.name), mtime:f.mtime, size:f.size });
    });
    state.files.outbox.forEach(function(f){
      var d2 = docFromName(f.name);
      items.push({ folder:OUTBOX, name:f.name, doc:d2, v:versionOf(f.name), mtime:f.mtime, size:f.size });
    });
    items.sort(function(a,b){ return (b.mtime||0) - (a.mtime||0); });
    var shown = items.slice(0, 24);
    var html = '<div class="vh"><h4>버전 기록</h4><span>미들박스 ' + state.files.middle.length + '개 · 아웃박스 ' + state.files.outbox.length +
      '개 · 이전 버전은 삭제되지 않고 폴더에 남습니다</span>' +
      '<button class="mini-btn" type="button" id="vRefresh">폴더 새로고침</button></div>';
    if (!shown.length){
      html += '<div class="empty">아직 기록이 없습니다. [이야기에게 생성]을 누르면 middle box/에 v01 파일이 만들어집니다.</div>';
    } else {
      html += '<div class="vgrid">' + shown.map(function(it){
        var cls = 'vcard' + (it.folder === OUTBOX ? ' final' : '');
        var nm = it.name.replace(/^final_/, '');
        return '<button class="' + cls + '" type="button" data-open2="' + esc(it.folder) + '|' + esc(it.name) + '">' +
          '<span class="h"><span class="v">' + (it.folder === OUTBOX ? 'FINAL' : 'v' + pad2(it.v)) + '</span>' +
          '<span class="t">' + timeLabel(it.mtime) + '</span>' +
          (state.doc && state.doc.name === it.name ? '<span class="cur">열림</span>' : '') + '</span>' +
          '<span class="f">' + esc(it.doc ? it.doc.name + ' · ' : '') + esc(nm) + '</span>' +
          '<span class="m">' + (it.folder === OUTBOX ? 'outbox' : 'middle box') + ' · ' + sizeLabel(it.size) + '</span></button>';
      }).join('') + '</div>';
    }
    box.innerHTML = html;
    box.querySelectorAll('[data-open2]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var v = btn.getAttribute('data-open2').split('|');
        openFile(v[0], v[1]);
      });
    });
    var rf = $('#vRefresh');
    if (rf) rf.addEventListener('click', function(){ refreshAll(); toast('폴더를 다시 읽었습니다'); });
  }

  function renderAll(){
    renderBar(); renderFolders(); renderStages(); renderTabs(); renderMeta(); renderEditor(); renderTools(); renderRefs(); renderVersions();
    observeReveal();
  }

  /* ============================================================
     모달 · 파일 입력
     ============================================================ */
  function openPaste(){
    var m = $('#pasteModal');
    if (!m) return;
    $('#pasteName').value = '기획안_' + stampFile() + '.md';
    $('#pasteBody').value = '';
    m.hidden = false;
    setTimeout(function(){ $('#pasteName').focus(); }, 30);
  }
  function closePaste(){ var m = $('#pasteModal'); if (m) m.hidden = true; }

  /* ============================================================
     모드 (무료 4단계 / 프로 5단계)
     ============================================================ */
  function applyMode(mode){
    state.mode = mode;
    savePrefs();
    document.querySelectorAll('.seg').forEach(function(seg){ seg.setAttribute('data-mode', mode); });
    document.querySelectorAll('.seg-btn').forEach(function(b){
      b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode));
    });
    var hint = $('#modeHint');
    if (hint){
      hint.innerHTML = mode === 'pro'
        ? '프로 모드 — <strong>03 시퀀스</strong> 카드를 포함한 5단계 전체가 열려 있습니다.'
        : '무료 모드 — <strong>03 시퀀스</strong>가 제외된 4단계입니다. 02 시놉시스 다음이 04 트리트먼트로 이어집니다.';
    }
    var pf = $('#planFree'), pp = $('#planPro');
    if (pf && pp){
      var freeOn = mode === 'free';
      pf.style.borderColor = freeOn ? 'rgba(99,102,241,.45)' : '';
      pf.style.boxShadow = freeOn ? '0 30px 70px -45px rgba(99,102,241,.65)' : '';
      pp.style.borderColor = freeOn ? '' : 'rgba(99,102,241,.45)';
    }
    if (mode === 'free' && stageDef(state.stage).pro) state.stage = 4;
    renderStages(); renderTabs(); renderMeta(); renderTools();
  }

  /* ============================================================
     초기화
     ============================================================ */
  function observeReveal(){
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.rv').forEach(function(el){ el.classList.add('in'); });
      return;
    }
    if (window.__iyagiIO) {
      document.querySelectorAll('.rv:not(.in)').forEach(function(el){ window.__iyagiIO.observe(el); });
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin:'0px 0px -8% 0px', threshold:0.06 });
    window.__iyagiIO = io;
    document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });
  }

  function wire(){
    var ed = $('#editor');
    if (ed){
      ed.addEventListener('input', function(){
        state.doc.text = ed.value;
        state.doc.dirty = true;
        updateStats();
        var tNew = $('#tNew'), tFinal = $('#tFinal');
        if (tNew) tNew.disabled = !ed.value.trim();
        if (tFinal) tFinal.disabled = !ed.value.trim();
      });
    }
    var bc = $('#btnConnect'); if (bc) bc.addEventListener('click', connect);
    var br = $('#btnRefresh'); if (br) br.addEventListener('click', function(){ refreshAll().then(function(){ toast('폴더를 다시 읽었습니다 · inbox ' + state.files.inbox.length + ' · middle ' + state.files.middle.length + ' · outbox ' + state.files.outbox.length); }); });
    var bs = $('#btnSample'); if (bs) bs.addEventListener('click', function(){ seedSample(false); });
    var bd = $('#btnDisconnect'); if (bd) bd.addEventListener('click', disconnect);

    var fi = $('#fileInput');
    if (fi) fi.addEventListener('change', function(){
      if (fi.files && fi.files.length) addFiles(fi.files);
      fi.value = '';
    });
    var pa = $('#pasteAdd'); if (pa) pa.addEventListener('click', function(){
      var name = $('#pasteName').value.trim();
      var body = $('#pasteBody').value;
      if (!body.trim()){ toast('본문을 붙여 넣어 주세요.'); return; }
      closePaste();
      addText(name, body);
    });
    var pc = $('#pasteCancel'); if (pc) pc.addEventListener('click', closePaste);
    var pm = $('#pasteModal'); if (pm) pm.addEventListener('click', function(e){ if (e.target === pm) closePaste(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closePaste(); });

    document.querySelectorAll('.seg-btn').forEach(function(b){
      b.addEventListener('click', function(){ applyMode(b.getAttribute('data-mode')); });
    });

    var lastFocus = 0;
    function autoRefresh(){
      if (Date.now() - lastFocus < 1200) return;
      lastFocus = Date.now();
      if (state.doc && state.doc.dirty) return;
      if (FS.kind === 'none') return;
      refreshAll();
    }
    window.addEventListener('focus', autoRefresh);
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) autoRefresh(); });

    window.addEventListener('beforeunload', function(e){
      if (state.doc && state.doc.dirty){ e.preventDefault(); e.returnValue = ''; }
    });
  }

  async function init(){
    wire();
    observeReveal();
    applyMode(state.mode);
    renderRefs();
    renderEditor();
    await FS.boot();
    renderAll();
    if (FS.kind !== 'fs' && !state.files.inbox.length && !state.seeded){
      await seedSample(true);
    } else {
      await loadRefs();
    }
    if (!state.doc.name){
      var latest = state.files.middle[0];
      if (latest){
        try {
          var text = await FS.read(MIDDLE, latest.name);
          var doc = docFromName(latest.name);
          if (doc) state.stage = doc.n;
          state.doc = { folder:MIDDLE, name:latest.name, text:text, dirty:false };
        } catch(e){}
      }
      renderAll();
    }
    /* 폴더 상태를 한 번 더 반영 */
    renderBar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 다른 스크립트(문의 폼)에서 쓸 수 있게 */
  window.IyagiStudio = { FS:FS, state:state, refresh:refreshAll };
})();
