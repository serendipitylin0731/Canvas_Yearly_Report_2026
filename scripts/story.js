'use strict';
// 地址只指向已写好的角色和插画版本，内容全部来自 students.js。
const [roleCode, edition] = location.hash.slice(1).split('-');
const profile = cast.find(role => role.code === roleCode) || cast[0];
const variant = edition === '2' ? 1 : 0;
const data = profile.editions[variant];
illustrate(campusArt, variant, figures[profile.figure][variant]);
const format = new Intl.NumberFormat('zh-CN', {maximumFractionDigits:2}).format;
const pad = n => String(n).padStart(2,'0');
const percent = n => format(n)+'%';
const beyond = n => n < 10 ? '<10%' : percent(n);
const hours = n => pad(n)+':00–'+pad(n+1)+':00';
const partsText = parts => parts.map(part => typeof part === 'string' ? part : part.text).join('');

// 文字、数字动画和海报共享同一份页面内容。
function storyPages({足迹,时光,作业,测验,互动}){
  const stat = value => ({value,text:format(value)});
  const detail = (label,value,unit,bar) => ({label,parts:[stat(value),unit],bar});
  const compare = (label,value) => [label+'超过了',beyond(value),'的同学。'];
  const videos = 时光.直播!=null && 时光.点播!=null;
  const minutes = videos ? 时光.直播+时光.点播 : 0;
  const completion = 作业.完成/作业.布置;
  return {
    1: {
      before:'走进 ',main:stat(足迹.课程),unit:'门课',marks:足迹.课程,
      lines:[['这一程，跨越了 ',stat(2),' 个学期。'],['你在 ',stat(足迹.活跃课程),' 门课里留下了学习足迹。']],
      details:[detail('总活跃天数',足迹.天数,' 天'),detail('课程页面浏览',足迹.浏览,' 次')],
      insights:[]
    },
    2: {
      main:stat(时光.小时),unit:'小时',
      lines:minutes ? [['直播和点播合计 ',format(minutes),' 分钟。']] : [],
      share:minutes ? 时光.直播/minutes : null,
      details:videos ? [detail('观看直播',时光.直播,' 分钟'),detail('观看点播',时光.点播,' 分钟')] : [],
      insights:[compare('学习时长',时光.超过),['最勤奋的一天是',时光.最勤奋日,'。']]
    },
    3: {
      before:'完成 ',main:stat(作业.完成),unit:'项作业',posterUnit:'项作业已完成',
      lines:[['共 ',stat(作业.布置),' 项作业'],['完成率 ',stat(completion*100),'%']],bar:completion,
      details:[{label:'测验完成数 / 总数',parts:[stat(测验.完成),' / ',stat(测验.布置)],bar:测验.完成/测验.布置},
               detail('测验得分率',测验.得分率,'%',测验.得分率/100)],
      insights:[compare('作业总数',作业.超过),['最常交作业的时间是',hours(作业.提交时刻),'。']]
    },
    4: {
      main:stat(互动.签到),unit:'次签到',
      lines:[['课堂发起 ',stat(互动.发起),互动.签到===互动.发起?' 次签到，你全都到了。':' 次签到。'],
             [stat(互动.提问),' 次提问，你回答了 ',stat(互动.回答),' 次。']],
      details:[detail('签到参与率',100*互动.签到/互动.发起,'%'),detail('问答参与率',100*互动.回答/互动.提问,'%')],
      insights:[]
    }
  };
}

function storyDetails({昵称,学院,足迹,时光,作业,测验,互动,课程卡}){
  const ratio=(a,b)=>percent(100*a/b);
  const minutes=n=>n==null?'暂无':format(n)+' 分钟';
  return {
    我的年度:{姓名:昵称,学院,学期:'2026 春季、2026 秋季',年度形象:profile.name},
    学习足迹:{总活跃天数:足迹.天数,最勤奋的一天:时光.最勤奋日,课程数:足迹.课程,活跃课程数:足迹.活跃课程,
      无活动课程数:足迹.课程-足迹.活跃课程,页面浏览次数:format(足迹.浏览),学习时长:时光.小时+' 小时',
      学习时长对比:'超过 '+beyond(时光.超过)+' 的同学',直播:minutes(时光.直播),点播:minutes(时光.点播),
      '相对活跃度·校均值':时光.相对活跃度||'暂无'},
    作业:{总数:作业.布置,完成数:作业.完成,按时提交数:作业.完成-作业.迟交,迟交数:作业.迟交,缺交数:作业.布置-作业.完成,
      完成率:ratio(作业.完成,作业.布置),得分率:percent(作业.得分率),按时提交率:ratio(作业.完成-作业.迟交,作业.完成),
      作业总数对比:'超过 '+beyond(作业.超过)+' 的同学',按时提交率对比:'超过 '+beyond(作业.按时表现)+' 的同学',最常交作业的时间:hours(作业.提交时刻)},
    测验:{总数:测验.布置,完成数:测验.完成,完成率:ratio(测验.完成,测验.布置),得分率:percent(测验.得分率)},
    讨论:{总数:互动.讨论,参与次数:互动.参与讨论,参与率:ratio(互动.参与讨论,互动.讨论),得分率:percent(互动.讨论得分率)},
    课堂互动:{签到次数:互动.签到,发起签到次数:互动.发起,签到参与率:ratio(互动.签到,互动.发起),
      提问次数:互动.提问,回答次数:互动.回答,问答参与率:ratio(互动.回答,互动.提问)},
    代表课程:课程卡
  };
}
