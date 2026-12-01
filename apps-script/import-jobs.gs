/**
 * استيراد وظائف تلقائي إلى بلوجر (Google Apps Script)
 * Scheduled import of jobs into Blogger as real posts.
 *
 * الطريقة:
 * 1. افتح script.google.com واعمل مشروع جديد، والصق الملف ده.
 * 2. من Project Settings فعّل "Show appsscript.json" وأضف السكوب:
 *      "oauthScopes": ["https://www.googleapis.com/auth/blogger",
 *                      "https://www.googleapis.com/auth/script.external_request"]
 * 3. غيّر BLOG_ID و FEED_URLS تحت.
 * 4. شغّل setup() مرة واحدة (بتطلب موافقة على الوصول لبلوجر).
 * 5. من Triggers ضيف trigger لـ importJobs كل ساعة.
 *
 * ملاحظة: ده بيعمل مقالات حقيقية في بلوجر، يعني الوظائف بتتأرشف وتظهر في
 * نتائج جوجل، وبتمسح/تعدّل من بلوجر عادي.
 */

var CONFIG = {
  BLOG_ID: 'ضع_معرف_المدونة_هنا',      // من إعدادات المدونة، أو من رابط لوحة التحكم
  FEED_URLS: [
    'https://raw.githubusercontent.com/volex960/auto-jobs-blogger/main/demo/jobs.json'
  ],
  LABEL: 'وظائف',                       // الليبل اللي بيتحط على كل وظيفة مستوردة
  MAX_POSTS_PER_RUN: 10,                // لحماية الحصة اليومية
  PUBLISH: true,                        // false = يحفظها كمسودات
  DRY_RUN: false                        // true = يطبع بس من غير ما ينشر
};

function setup() {
  PropertiesService.getScriptProperties().setProperty('SEEN', '{}');
  Logger.log('تم. ضيف trigger لـ importJobs.');
}

function importJobs() {
  var seen = JSON.parse(PropertiesService.getScriptProperties().getProperty('SEEN') || '{}');
  var created = 0;
  var errors = [];

  CONFIG.FEED_URLS.forEach(function (url) {
    var jobs = [];
    try {
      jobs = fetchJobs(url);
    } catch (e) {
      errors.push(url + ' → ' + e);
      return;
    }
    jobs.sort(function (a, b) { return (b.posted || 0) - (a.posted || 0); });

    for (var i = 0; i < jobs.length; i++) {
      if (created >= CONFIG.MAX_POSTS_PER_RUN) break;
      var job = jobs[i];
      var key = job.id || (job.title + '|' + job.company);
      if (seen[key]) continue;

      if (CONFIG.DRY_RUN) {
        Logger.log('[DRY] ' + job.title + ' — ' + job.company);
        seen[key] = Date.now();
        created++;
        continue;
      }
      try {
        createPost(job);
        seen[key] = Date.now();
        created++;
      } catch (e) {
        errors.push(job.title + ' → ' + e);
      }
    }
  });

  // نخلي الذاكرة بحجم معقول: آخر 2000 مفتاح
  var keys = Object.keys(seen);
  if (keys.length > 2000) {
    keys.sort(function (a, b) { return seen[a] - seen[b]; });
    keys.slice(0, keys.length - 2000).forEach(function (k) { delete seen[k]; });
  }
  PropertiesService.getScriptProperties().setProperty('SEEN', JSON.stringify(seen));
  Logger.log('اتضاف: ' + created + ' وظيفة. أخطاء: ' + (errors.length ? errors.join(' | ') : 'مفيش'));
}

function fetchJobs(url) {
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  if (res.getResponseCode() !== 200) throw new Error('HTTP ' + res.getResponseCode());
  var data = JSON.parse(res.getContentText());
  var list = Array.isArray(data) ? data : (data.jobs || data.items || data.data || data.results || data.entries || []);
  return list.map(function (j) {
    return {
      id: String(j.id || j.slug || ''),
      title: j.title || j.job_title || j.position || j.name || '',
      company: j.company || j.company_name || j.employer || '',
      location: j.location || j.city || '',
      type: j.type || j.job_type || j.employment_type || '',
      category: j.category || j.department || '',
      salary: j.salary || j.salary_range || '',
      description: j.description || j.details || j.summary || '',
      url: j.url || j.apply_url || j.link || '',
      posted: j.posted || j.date || j.published || j.created_at || ''
    };
  }).filter(function (j) { return j.title; });
}

function createPost(job) {
  var token = ScriptApp.getOAuthToken();
  var body = {
    kind: 'blogger#post',
    title: job.title + (job.company ? ' - ' + job.company : ''),
    content: jobBody(job),
    labels: [CONFIG.LABEL, job.category].filter(Boolean)
  };
  var url = 'https://www.googleapis.com/blogger/v3/blogs/' + CONFIG.BLOG_ID + '/posts/';
  if (!CONFIG.PUBLISH) url += '?isDraft=true';

  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });
  if (res.getResponseCode() >= 300) throw new Error('Blogger API ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
}

function jobBody(job) {
  var rows = [
    job.company ? '<p><b>الشركة:</b> ' + esc(job.company) + '</p>' : '',
    job.location ? '<p><b>المكان:</b> ' + esc(job.location) + '</p>' : '',
    job.type ? '<p><b>نوع الدوام:</b> ' + esc(job.type) + '</p>' : '',
    job.salary ? '<p><b>الراتب:</b> ' + esc(job.salary) + '</p>' : ''
  ].join('');
  var desc = /<[a-z][\s\S]*>/i.test(job.description) ? job.description : '<p>' + esc(job.description) + '</p>';
  var apply = job.url ? '<p><a class="wz-btn" href="' + esc(job.url) + '" target="_blank" rel="noopener nofollow">قدّم على الوظيفة</a></p>' : '';
  return rows + desc + apply;
}

function esc(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
