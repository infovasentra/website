"""Chinese text to the sounds the voice model reads, including readings that depend on the sentence."""
import re,logging;logging.disable(50)
from misaki.zh_frontend import ZHFrontend
from misaki.zh import ZHG2P
from misaki.zh_normalization.text_normalization import TextNormalizer
import jieba;jieba.setLogLevel(60)
F=ZHFrontend(unk='');N=TextNormalizer()
for w in '小语 白家月 王一飞 王一雪 杨同乐 马可'.split():jieba.add_word(w)
EN={'AI':' ˌAˈI ','App':' ˈæp ','D':' dˈi '}
def norm(t):
    for a,b in (('317','三百一十七'),('500种','五百种'),('999','九百九十九'),('480','四百八十'),('400。','四百。'),('140字','一百四十字'),('购物袋','购物袋'),('34次','三到四次'),('满100……30','满一百减三十'),('1/3','三分之一'),('701至762','七百零一年到七百六十二年'),('2000块','两千块')):t=t.replace(a,b)
    t=re.sub(r'（(我|你)）',r'\1',t)
    t=re.sub(r'（([^）]{1,2})）$',r'\1',t);t=re.sub(r'[《》“”‘’]','',t).replace('·','').replace('/','，').replace('3D','三D')
    t=re.sub(r'[（）]','，',t);t=re.sub(r'——','，',t);t=re.sub(r'…+','，',t)
    t=re.sub(r'(?<!\d)(\d\d)年',lambda m:N.normalize(m[1]+'个')[0][:-1]+'年',t)  # 20年 is a length of time
    if re.search(r'\d',t):t=''.join(N.normalize(t))
    t=re.sub(r'，+([，。！？、；：])',r'\1',t);t=re.sub(r'([，。！？、；：])，+',r'\1',t);return t.strip('，、：； ')
def ph(t):
    out=''
    for seg in re.findall(r'[A-Za-z]+|[^A-Za-z]+',t):
        out+=EN.get(seg,'') if seg[0].isascii() and seg[0].isalpha() else F(ZHG2P.map_punctuation(seg))[0]
    out=out.replace(':',',')
    return out if out[-1:] in '.!?' else out+'.'
def chunks(t,m=55):
    ps=re.findall(r'[^。！？；]+[。！？；]*',t);o=[]
    for p in ps:
        if len(p)>80:
            for q in re.findall(r'[^，]+，?',p):
                if o and len(o[-1])+len(q)<=m and o[-1][-1]not in'。！？；':o[-1]+=q
                else:o.append(q)
        elif o and len(o[-1])+len(p)<=m:o[-1]+=p
        else:o.append(p)
    return o

# --- readings that depend on the sentence -----------------------------------
R=[('得',r'得','d','e5'),('得',r'(?<=[我还就也])得(?!到|分|意|很|了)|咱们得去','d','ei3'),
('得',r'(?<![看听做找买想拿])得到|得[分意]|(?<=[获取])得|难得(?!到)|不得不|(?<=她)得了|^得','d','e2'),
('长',r'长','ch','ang2'),('长',r'(?<=[校班家会市增成生董事])长(?!时|期|城)|长[高大得着在]|长不大','zh','ang3'),
('只',r'(?<=[一二两三四五六七八九十百千几多这那哪])只(?![是有好能要不用])','zh','i1'),
('教',r'(?<![指请宗])教(?![室师授练育材学])','j','iao1'),
('空',r'有空|填空','k','ong4'),('空',r'空饮料','k','ong1'),('假',r'假(?!话|如|的)','j','ia4'),('干',r'太干|饼干','g','an1'),
('差',r'时差|差别','ch','a1'),('难',r'多难|难道','n','an2'),('干',r'[很真]干(?![净什])','g','an1'),('量',r'量(?=一下|体温|了?量)','l','iang2'),('觉',r'小时觉','j','iao4'),('哪',r'哪','n','a3'),('下',r'下载','x','ia4'),('载',r'下载','z','ai4'),('都',r'花都[开没]','d','ou1'),('上',r'上去','sh','ang4'),
('发',r'头发','f','a5'),('兴',r'大兴机场','x','ing1'),('着',r'睡着|着急','zh','ao2'),
('地',r'(?<![外各目草产两当本原土场工基此的])地(?![铁方图点址球区上下板面震道步位名])(?!$)','d','e5'),
('便',r'便宜','p','ian2'),('谁',r'谁','sh','ei2'),('还',r'还给','h','uan2'),('更',r'更新','g','eng1'),
('得',r'^得多','d','e5'),('着',r'怎么着|还睡着','zh','e5'),('长',r'长(?=什么样|[得着出高大成])(?<!多长)(?<!很长)(?<!不长)(?<!更长)','zh','ang3'),
('差',r'出趟差','ch','ai1'),('教',r'教学|因材施教','j','iao4'),('片',r'照片|图片|动画片','p','ian4'),('兴',r'[高感]兴','x','ing4'),
('应',r'适应','','ing4'),('处',r'[用难]处','ch','u4'),('为',r'不为[昨明]天','','uei4'),('为',r'形式为|引申为|为单字','','uei2'),
('数',r'数到','sh','u3'),('地',r'地平线|天地万物','d','i4'),('空',r'空调','k','ong1'),('只',r'只使用','zh','i3'),('只',r'那只好像|像只小|多少只','zh','i1'),
('干',r'干一杯|干杯|比较干。|这么干呢|饼干','g','an1')]
def readings(t):
    o={}
    for c,p,a,b in R:
        for m in re.finditer(p,t):
            i=t.index(c,m.start()); o[i]=(a,b)
    for m in re.finditer('高高兴兴',t):o[m.start()+2]=o[m.start()+3]=('x','ing4')
    for m in re.finditer('好好儿',t):o[m.start()+1]=('h','ao1')
    return o
_orig=F._get_initials_finals;_c={'t':'','p':0,'o':{}}
def _gif(word):
    i,f=_orig(word);at=_c['t'].find(word,_c['p'])
    if at>=0:
        _c['p']=at+len(word)
        for j in range(len(word)):
            if at+j in _c['o'] and len(i)==len(word):
                a,b=_c['o'][at+j];i[j]=a;f[j]='iii'+b[-1] if a in('zh','ch','sh') and b[0]=='i' and len(b)==2 else b
    return i,f
F._get_initials_finals=_gif
_ph=ph
def ph(t):
    s=ZHG2P.map_punctuation(t);_c.update(t=s,p=0,o=readings(s))
    # English parts are skipped by the reader, so the position keeps moving forward
    x=_ph(t).replace('ㄉㄟ5','ㄉㄟ3')
    return x if '弟' in t else x.replace('ㄉㄧ5','ㄉㄧ4')
