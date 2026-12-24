import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { Article } from './articles';
import type { ArticleBlock } from './article-content';
export type BlogPost = { id:string; slug:string; title:string; category:string; image:string; alt:string; intro:string; blocks:ArticleBlock[]; tags:string[]; published:boolean; published_at:string; sort_order:number; revision:number };
export async function getArticles():Promise<Article[]> {
 'use cache';
 cacheLife({stale:60,revalidate:60,expire:300}); cacheTag('blog');
 const url=new URL('/rest/v1/blog_posts',process.env.NEXT_PUBLIC_SUPABASE_URL!);
 url.searchParams.set('published','eq.true'); url.searchParams.set('order','sort_order.asc,id.asc');
 const rows:BlogPost[]=[];
 for(let offset=0;;offset+=500){
 url.searchParams.set('offset',String(offset));url.searchParams.set('limit','500');
 const res=await fetch(url,{headers:{apikey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!},signal:AbortSignal.timeout(15000)});
 if(!res.ok) throw new Error('Не удалось загрузить статьи');
 const page:BlogPost[]=await res.json();rows.push(...page);if(page.length<500)break;
 }
 return rows.map(row=>({...row,cover:row.blocks.find(block=>block.type==='document')?.document.cover,image:{src:row.image,width:800,height:600},sections:[],closing:''}));
}
