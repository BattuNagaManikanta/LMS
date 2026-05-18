const express = require("express");
const multer = require("multer");
const fs = require("fs");

const {uploadMediaToCloudinary,deleteMediaFromCloudinary} = require("../../helpers/cloudinary.js")


const router = express.Router();

const upload = multer({
    dest : 'uploads/'
});

router.post('/upload' , upload.single('file'),async (req , res) =>{
    try {
        const result = await uploadMediaToCloudinary(req.file.path);
        fs.unlinkSync(req.file.path); // 🧹 delete temp file
        res.status(200).json({
            success : true,
            data : result
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : 'Error uploading file'
        })
    }
})


router.delete('/delete/:id',async (req,res) =>{
    try {
        const {id} = req.params;
        if(!id){
            return({
                success : false,
                message : "Asset Id is required"
            })
        }
        await deleteMediaFromCloudinary(id);
        res.status(200).json({
            success : true,
            message : "Assset deleted successfully from cloudinary"
        })
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : 'Error deleting file'
        })
    }
})

router.post('/bulk-upload' , upload.array('files',10), async(req,res) =>{
    try {
        const uploadPromises = req.files.map(fileItem => uploadMediaToCloudinary(fileItem.path))

        const results = await Promise.all(uploadPromises);

        req.files.map(fileItem => fs.unlinkSync(fileItem.path));

        res.status(200).json({
            success : true,
            data : results
        })

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success : false,
            message : "Error in bulk uploading files"
        })
    }
})


module.exports = router;