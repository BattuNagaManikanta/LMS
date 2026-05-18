const cloudinary = require("cloudinary").v2

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});


async function uploadMediaToCloudinary(filePath){
    // console.log(filePath);
    try{
        const result =await cloudinary.uploader.upload(filePath , {
            resource_type : "auto"
        });
        return result;
    }
    catch(err){
        console.log("Error uploading to cloudinary : ",err);
    }
}

async function deleteMediaFromCloudinary(publicId) {
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.log("Failed to delete asset from cloudinary : ",error);
    }
}

module.exports = {uploadMediaToCloudinary,deleteMediaFromCloudinary}