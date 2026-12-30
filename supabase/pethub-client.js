/* PetHub Supabase browser adapter.
   Requires @supabase/supabase-js v2 loaded as window.supabase. */
(function(){
  'use strict';
  const cfg=window.PETHUB_SUPABASE_CONFIG||{};
  const ready=!!(window.supabase&&cfg.url&&cfg.publishableKey&&!cfg.url.includes('YOUR_PROJECT')&&!cfg.publishableKey.includes('YOUR_SUPABASE'));
  const client=ready?window.supabase.createClient(cfg.url,cfg.publishableKey,{
    auth:{autoRefreshToken:true,persistSession:true,detectSessionInUrl:true}
  }):null;
  const fail=(e)=>({ok:false,error:e?.message||String(e||'Unknown error')});
  async function result(p){const {data,error}=await p;return error?fail(error):{ok:true,data};}
  const api={
    configured:ready,
    client,
    async signUp(email,password){if(!client)return fail('Supabase URL و publishable key تنظیم نشده‌اند.');return result(client.auth.signUp({email,password}));},
    async signIn(email,password){if(!client)return fail('Supabase URL و publishable key تنظیم نشده‌اند.');return result(client.auth.signInWithPassword({email,password}));},
    async signOut(){if(!client)return fail('Supabase تنظیم نشده است.');return result(client.auth.signOut());},
    async session(){if(!client)return fail('Supabase تنظیم نشده است.');return result(client.auth.getSession());},
    onAuthChange(callback){if(!client)return null;return client.auth.onAuthStateChange(callback);},
    async load(){
      if(!client)return fail('Supabase URL و publishable key تنظیم نشده‌اند.');
      const {data:{user},error:authError}=await client.auth.getUser();
      if(authError||!user)return fail('برای دریافت اطلاعات ابتدا وارد حساب شو.');
      const [pets,records,posts]=await Promise.all([
        client.from('pets').select('*').order('created_at'),
        client.from('pet_records').select('*').order('created_at'),
        client.from('community_posts').select('*').order('created_at')
      ]);
      const err=pets.error||records.error||posts.error;if(err)return fail(err);
      const petMap=new Map((pets.data||[]).map(p=>[p.id,p]));
      return {ok:true,data:{
        pets:(pets.data||[]).map(p=>({id:p.client_ref,name:p.name,type:p.animal_type,breed:p.breed||'',birthday:p.birth_date||'',emoji:p.animal_type==='گربه'?'🐱':'🐾',cloudId:p.id})),
        active:null,
        records:(records.data||[]).map(r=>({id:r.client_ref,petId:petMap.get(r.pet_id)?.client_ref,type:r.record_type,title:r.title,date:r.record_date||'',category:r.category||'',note:r.note||'',value:r.weight_kg,amount:r.amount,time:''})),
        posts:(posts.data||[]).map(p=>({id:p.client_ref,title:p.title,body:p.body,author:p.author_id,created:new Date(p.created_at).getTime(),likes:0,replies:[],cloudId:p.id}))
      }};
    },
    async save(state){
      if(!client)return fail('Supabase URL و publishable key تنظیم نشده‌اند.');
      const {data:{user},error:authError}=await client.auth.getUser();
      if(authError||!user)return fail('نشست کاربر معتبر نیست؛ دوباره وارد شو.');
      const existing=await client.from('pets').select('id,client_ref').eq('owner_id',user.id);
      if(existing.error)return fail(existing.error);
      const idByRef=new Map((existing.data||[]).map(x=>[String(x.client_ref),x.id]));
      const petRows=(state.pets||[]).map(p=>({owner_id:user.id,client_ref:String(p.id),name:String(p.name).slice(0,60),animal_type:String(p.type||'سایر').slice(0,30),breed:String(p.breed||'').slice(0,80)||null,birth_date:p.birthday||null,weight_kg:null}));
      if(petRows.length){const up=await client.from('pets').upsert(petRows,{onConflict:'owner_id,client_ref'}).select('id,client_ref');if(up.error)return fail(up.error);up.data.forEach(x=>idByRef.set(String(x.client_ref),x.id));}const keepPets=new Set(petRows.map(x=>x.client_ref));const removePets=(existing.data||[]).filter(x=>!keepPets.has(x.client_ref)).map(x=>x.id);if(removePets.length){const del=await client.from('pets').delete().eq('owner_id',user.id).in('id',removePets);if(del.error)return fail(del.error);}
      const recordRows=(state.records||[]).map(r=>({owner_id:user.id,client_ref:String(r.id),pet_id:idByRef.get(String(r.petId)),record_type:r.type,title:String(r.title||r.category||'ثبت جدید').slice(0,120),record_date:r.date||null,category:r.category||null,note:String(r.note||'').slice(0,2000)||null,weight_kg:r.type==='weight'?Number(r.value):null,amount:r.type==='expense'?Number(r.amount):null})).filter(r=>r.pet_id);
      if(recordRows.length){const up=await client.from('pet_records').upsert(recordRows,{onConflict:'owner_id,client_ref'});if(up.error)return fail(up.error);}const oldRecords=await client.from('pet_records').select('id,client_ref').eq('owner_id',user.id);if(oldRecords.error)return fail(oldRecords.error);const keepRecords=new Set(recordRows.map(x=>x.client_ref));const removeRecords=(oldRecords.data||[]).filter(x=>!keepRecords.has(x.client_ref)).map(x=>x.id);if(removeRecords.length){const del=await client.from('pet_records').delete().eq('owner_id',user.id).in('id',removeRecords);if(del.error)return fail(del.error);}
      const postRows=(state.posts||[]).map(p=>({author_id:user.id,client_ref:String(p.id),title:String(p.title||'').slice(0,120),body:String(p.body||'').slice(0,3000)})).filter(p=>p.title&&p.body);
      if(postRows.length){const up=await client.from('community_posts').upsert(postRows,{onConflict:'author_id,client_ref'});if(up.error)return fail(up.error);}const oldPosts=await client.from('community_posts').select('id,client_ref').eq('author_id',user.id);if(oldPosts.error)return fail(oldPosts.error);const keepPosts=new Set(postRows.map(x=>x.client_ref));const removePosts=(oldPosts.data||[]).filter(x=>!keepPosts.has(x.client_ref)).map(x=>x.id);if(removePosts.length){const del=await client.from('community_posts').delete().eq('author_id',user.id).in('id',removePosts);if(del.error)return fail(del.error);}
      return {ok:true};
    }
  };
  window.PetHubCloud=api;
})();