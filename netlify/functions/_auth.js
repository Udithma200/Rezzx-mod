import jwt from "jsonwebtoken";
export function tokenFor(user){return jwt.sign({id:user.id,username:user.username,role:user.role||"user"},process.env.JWT_SECRET,{expiresIn:"7d"});}
export function getAuth(event){
 const h=event.headers?.authorization||event.headers?.Authorization||"";
 if(!h.startsWith("Bearer ")) return null;
 try{return jwt.verify(h.slice(7),process.env.JWT_SECRET);}catch{return null;}
}
export function requireAdmin(event){
 const u=getAuth(event); if(!u||u.role!=="admin") return null; return u;
}
export function json(statusCode,body){return {statusCode,headers:{"content-type":"application/json","access-control-allow-origin":"*"},body:JSON.stringify(body)};}
export function cors(){return {statusCode:204,headers:{"access-control-allow-origin":"*","access-control-allow-headers":"Content-Type,Authorization","access-control-allow-methods":"GET,POST,PUT,DELETE,OPTIONS"}};}
