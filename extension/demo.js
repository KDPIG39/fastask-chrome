const liveReading=location.protocol==='chrome-extension:' && location.search==='?live';
if(liveReading){
  document.querySelector('header small').textContent='模型试读　/　查询将使用已配置的模型';
  document.querySelector('aside footer').textContent='可以选中任意词句进行真实查询。云端模型可能按调用计费。';
  document.title='速问 FastAsk · 模型试读';
}
function fastAskTrial({context,question,webMode,modelId},send){
  const exampleSearch=question==='DeepSeek 现在支持联网搜索吗？';
  if(exampleSearch){
    const enabled=webMode!=='off';
    const sources=[
      {title:'联网工具使用指南',host:'api-docs.deepseek.com',url:'https://api-docs.deepseek.com/zh-cn/guides/web_tools/'},
      {title:'DeepSeek 发布全家桶应用 API',host:'api-docs.deepseek.com',url:'https://api-docs.deepseek.com/zh-cn/news/news261113/',date:'2026-11-13'}
    ];
    if(enabled)send({phase:'sample'});
    const timer=setTimeout(()=>{
      send({part:enabled?'支持。开发者可以给 DeepSeek 开启联网工具，由模型判断是否搜索。搜索有助于获取新资料，上下文窗口则决定它一次能读到多少信息。':'当前关闭了联网。切换为「自动联网」或「联网优先」，再点一次「联网示例」可以查看预设的来源列表。'});
      send({done:true,web:enabled?{state:'sources',sample:true,sources}:null});
    },enabled?550:120);
    return ()=>clearTimeout(timer);
  }
  const space=context.before.includes('货运飞船');
  const example=/例|比喻|比如|类比/.test(question);
  const simple=/简单|通俗|白话|一句话/.test(question);
  const answers=space?[
    '这里的「窗口」指发射窗口，也就是适合火箭发射的一段时间。\n\n原文说「空间站一直在绕地球飞行」。发射场和目标的位置在变化，只有选对起飞时间，飞船才能按计划进入合适的轨道，追上空间站。',
    '想象你要跳上一列绕圈行驶的小火车。它经过站台的那几秒，就是你的上车窗口。错过这几秒，就要等它再绕一圈。',
    '可以把它理解成「适合出发的时间」。太早或太晚，都很难按计划追上空间站。',
    '因为目标一直在移动。原文说发射场也随地球自转，两边的位置关系不断变化。即使天气合适，也要等它们再次处在合适的位置。'
  ]:[
    '这里的「窗口」指上下文窗口，也就是模型这次回答时能读到的内容范围。\n\n原文说开头的设定可能「被挤出窗口」。聊天记录里还留着主角是左撇子这句话，但它可能已经不在这次发给模型的内容里了。',
    '比如你只能摊开三页稿纸。翻到第四页时，第一页就得收起来。主角惯用哪只手写在第一页，除非把这条设定抄到新的一页，否则眼下就看不到了。',
    '它就像一张大小有限的书桌。旧稿还在抽屉里，但模型只能读到现在摆在桌面上的那几页。',
    '文中提到把人物设定整理成短卡片。这样做能把早期细节重新放到模型这一次读得到的范围里，也能给新内容留出空间。'
  ];
  let text=answers[!question?0:example?1:simple?2:3];
  if(!context.term.includes('窗口')) text='试读页仅为标黄的「窗口」准备了解释。请重新选中「窗口」体验。';
  else if(question&&!example&&!simple&&!/为什么|怎么办|怎么做|如何|原因|办法|错过|忘记/.test(question)) text='这是离线试读，暂时只能展示预设回答。可以试试「说得简单点」或「举个例子」。';
  if(!space && !question && context.term.includes('窗口')) text='上下文窗口是模型一次能读到的信息范围。\n\n对话越长，越早的内容就越可能被挤出这个范围，所以模型有时会忘记之前的细节。';
  if(!space && question.includes('长期记忆')) text=modelId==='trial-q'?'长期记忆可以跨对话保留信息。要在此刻使用这些信息，往往还要把相关内容取回上下文窗口。':'窗口像眼前的书桌，长期记忆像书架。书桌上放不下的资料，可以收进书架，需要时再取出来。';
  let i=0;
  const timer=setInterval(()=>{send({part:text.slice(i,i+4)});i+=4;if(i>=text.length){clearInterval(timer);send({done:true});}},22);
  return ()=>clearInterval(timer);
}
const articles=[...document.querySelectorAll('article')],tabs=[...document.querySelectorAll('nav button')];
tabs.forEach((tab,i)=>tab.onclick=()=>{
  window.dispatchEvent(new PopStateEvent('popstate'));
  getSelection().removeAllRanges();
  tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));articles[j].hidden=i!==j;});
});
document.getElementById('select').onclick=()=>{
  const target=document.querySelector('article:not([hidden]) mark');
  target.scrollIntoView({block:'center'});
  const r=document.createRange();r.selectNodeContents(target);
  const s=getSelection();s.removeAllRanges();s.addRange(r);
  requestAnimationFrame(()=>document.dispatchEvent(new Event('fastask-trial-selection')));
};
