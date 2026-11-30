import {db} from "./_db.js";import bcrypt from "bcryptjs";import {json,cors,tokenFor} from "./_auth.js";
export async function handler(event){
 if(event.httpMethod==="OPTIONS")return cors();const sql=db();
 try{
  const b=JSON.parse(event.body||"{}");
  if(event.httpMethod==="POST"&&b.action==="register"){
   const {username,phone,password}=b;
   if(!username||!phone||!password||password.length<10)return json(400,{error:"Complete all fields. Password must be at least 10 characters."});
   const hash=await bcrypt.hash(password,12);
   const rows=await sql`INSERT INTO users(username,phone,password_hash) VALUES(${username},${phone},${hash}) RETURNING id,username,phone,wallet_balance`;
   return json(201,{user:rows[0],token:tokenFor(rows[0])});
  }
  if(event.httpMethod==="POST"&&b.action==="login"){
   const rows=await sql`SELECT * FROM users WHERE username=${b.username}`;
   if(!rows.length||!(await bcrypt.compare(b.password,rows[0].password_hash)))return json(401,{error:"Invalid login"});
   const u=rows[0];const role=(u.username===process.env.ADMIN_USERNAME)?"admin":"user";
   return json(200,{user:{id:u.id,username:u.username,phone:u.phone,wallet_balance:u.wallet_balance,role},token:tokenFor({id:u.id,username:u.username,role})});
  }
  return json(400,{error:"Unsupported action"});
 }catch(e){return json(400,{error:e.message||"Request failed"});}
}
