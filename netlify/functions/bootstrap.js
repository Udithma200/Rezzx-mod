import {db} from "./_db.js";import bcrypt from "bcryptjs";import {json,cors} from "./_auth.js";
export async function handler(event){
 if(event.httpMethod==="OPTIONS")return cors();
 if(event.httpMethod!=="POST")return json(405,{error:"Method not allowed"});
 const sql=db();const username=process.env.ADMIN_USERNAME||"admin",phone=process.env.ADMIN_PHONE||"94710961494";
 const password=process.env.ADMIN_PASSWORD;
 if(!password||password==="change_this_before_deploying")return json(400,{error:"Set a strong ADMIN_PASSWORD environment variable first."});
 const exists=await sql`SELECT id FROM users WHERE username=${username}`;
 if(exists.length)return json(200,{message:"Admin already exists. Bootstrap is disabled."});
 const hash=await bcrypt.hash(password,12);
 await sql`INSERT INTO users(username,phone,password_hash) VALUES(${username},${phone},${hash})`;
 await sql`UPDATE users SET username=${username} WHERE phone=${phone}`;
 return json(200,{message:"Admin account created. Remove/disable bootstrap function after setup."});
}
