// The page sends only the short, currently needed part of the opening.
// Decode independent WebP cells off the UI thread, transfer ownership once.
'use strict'
self.onmessage=async({data:[i,blob,ends]})=>{
 const cells=[]
 try{
   for(let j=0;j<ends.length;j++){
     const part=blob.slice(ends[j-1]||0,ends[j],'image/webp')
     cells.push(createImageBitmap(part))
   }
   const frames=await Promise.all(cells)
   self.postMessage([i,frames],frames)
 }catch{
   for(const cell of cells)cell.then(b=>b.close?.(),()=>{})
   self.postMessage([i,null])
 }
}
