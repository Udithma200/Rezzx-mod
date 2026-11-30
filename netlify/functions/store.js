import {db} from "./_db.js";import {json,cors,getAuth,requireAdmin} from "./_auth.js";
export async function handler(event){
 if(event.httpMethod==="OPTIONS")return cors();const sql=db();const u=getAuth(event);
 try{
 if(event.httpMethod==="GET"){
  const packages=await sql`SELECT * FROM packages WHERE active=true ORDER BY price`;
  const stock=await sql`SELECT package_id,count(*)::int as count FROM keys_stock WHERE status='available' GROUP BY package_id`;
  return json(200,{packages,stock});
 }
 if(!u)return json(401,{error:"Login required"});
 if(event.httpMethod==="GET"&&event.queryStringParameters?.me==="1"){
  const user=await sql`SELECT id,username,phone,wallet_balance FROM users WHERE id=${u.id}`;
  const orders=await sql`SELECT o.*,p.title,k.key_value FROM orders o JOIN packages p ON p.id=o.package_id LEFT JOIN keys_stock k ON k.id=o.key_id WHERE o.user_id=${u.id} ORDER BY o.created_at DESC`;
  const tx=await sql`SELECT * FROM wallet_transactions WHERE user_id=${u.id} ORDER BY created_at DESC`;
  return json(200,{user:user[0],orders,transactions:tx});
 }
 if(event.httpMethod==="POST"){
  const b=JSON.parse(event.body||"{}");
  if(b.action==="deposit"){
   if(!Number.isFinite(+b.amount)||+b.amount<=0||+b.amount>100000)return json(400,{error:"Invalid amount"});
   const rows=await sql`INSERT INTO deposits(user_id,amount,receipt_url) VALUES(${u.id},${+b.amount},${b.receipt_url||null}) RETURNING *`;
   return json(201,{deposit:rows[0]});
  }
  if(b.action==="buy"){
   // Purchase transaction uses row locks/transactional DB function in production; this starter uses atomic conditional updates.
   const pkg=await sql`SELECT * FROM packages WHERE id=${b.package_id} AND active=true`;
   if(!pkg.length)return json(404,{error:"Package unavailable"});
   const key=await sql`SELECT id,key_value FROM keys_stock WHERE package_id=${b.package_id} AND status='available' ORDER BY id LIMIT 1`;
   if(!key.length)return json(409,{error:"Out of stock"});
   const charge=+pkg[0].price;
   const wallet=await sql`UPDATE users SET wallet_balance=wallet_balance-${charge} WHERE id=${u.id} AND wallet_balance>=${charge} RETURNING wallet_balance`;
   if(!wallet.length)return json(409,{error:"Insufficient wallet balance"});
   const ord=await sql`INSERT INTO orders(user_id,package_id,amount,status) VALUES(${u.id},${b.package_id},${charge},'completed') RETURNING id`;
   const claimed=await sql`UPDATE keys_stock SET status='sold',order_id=${ord[0].id WHERE id=${key[0].id} AND status='available' RETURNING id,key_value`;
   if(!claimed.length){await sql`UPDATE users SET wallet_balance=wallet_balance+${charge} WHERE id=${u.id}`;return json(409,{error:"Key was claimed; refunded balance. Try again."});}
   await sql`UPDATE orders SET key_id=${claimed[0].id} WHERE id=${ord[0].id}`;
   await sql`INSERT INTO wallet_transactions(user_id,amount,kind,description,order_id) VALUES(${u.id},-${charge},'purchase',${pkg[0].title},${ord[0].id})`;
   return json(200,{order_id:ord[0].id,key:claimed[0].key_value,balance:wallet[0].wallet_balance});
  }
 }
 const a=requireAdmin(event);if(!a)return json(403,{error:"Admin only"});
 if(event.httpMethod==="PUT"){
  if(b.action==="add_balance"){
   const rows=await sql`UPDATE users SET wallet_balance=wallet_balance+${+b.amount} WHERE id=${+b.user_id} RETURNING wallet_balance`;
   if(!rows.length)return json(404,{error:"User not found"});
   await sql`INSERT INTO wallet_transactions(user_id,amount,kind,description) VALUES(${+b.user_id},${+b.amount},'admin_credit',${b.description||"Admin wallet credit"})`;
   return json(200,{balance:rows[0].wallet_balance});
  }
  if(b.action==="approve_deposit"){
   const d=await sql`SELECT * FROM deposits WHERE id=${+b.deposit_id} AND status='pending'`;
   if(!d.length)return json(404,{error:"Pending deposit not found"});
   await sql`UPDATE deposits SET status='approved' WHERE id=${+b.deposit_id} AND status='pending'`;
   await sql`UPDATE users SET wallet_balance=wallet_balance+${d[0].amount} WHERE id=${d[0].user_id}`;
   await sql`INSERT INTO wallet_transactions(user_id,amount,kind,description,deposit_id) VALUES(${d[0].user_id},${d[0].amount},'deposit','Approved deposit',${d[0].id})`;
   return json(200,{message:"Deposit approved"});
  }
 }
 if(event.httpMethod==="POST"&&b.action==="add_keys"){
  const list=(b.keys||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  for(const value of list)await sql`INSERT INTO keys_stock(package_id,key_value) VALUES(${+b.package_id},${value})`;
  return json(200,{added:list.length});
 }
 if(event.httpMethod==="POST"&&b.action==="add_package"){
  const p=await sql`INSERT INTO packages(title,price,active) VALUES(${b.title},${+b.price},true) RETURNING *`;return json(201,{package:p[0]});
 }
 if(event.httpMethod==="PUT"&&b.action==="edit_package"){
  const p=await sql`UPDATE packages SET title=${b.title},price=${+b.price},active=${!!b.active} WHERE id=${+b.id} RETURNING *`;return json(200,{package:p[0]});
 }
 if(event.httpMethod==="GET"&&event.queryStringParameters?.admin==="1"){
  const users=await sql`SELECT id,username,phone,wallet_balance FROM users ORDER BY id`;
  const deposits=await sql`SELECT d.*,u.username FROM deposits d JOIN users u ON u.id=d.user_id ORDER BY d.created_at DESC`;
  const packages=await sql`SELECT * FROM packages ORDER BY id`;
  const keys=await sql`SELECT k.*,p.title FROM keys_stock k JOIN packages p ON p.id=k.package_id ORDER BY k.id DESC`;
  return json(200,{users,deposits,packages,keys});
 }
 return json(404,{error:"Not found"});
 }catch(e){return json(400,{error:e.message||"Request failed"});}
}
