const paypal = require("../../helpers/paypal");
const Order = require("../../models/Order");
const Course = require("../../models/Course");
const StudentCourses = require("../../models/StudentCourses");


const createOrder = async (req,res) =>{
    try {
        const {
            userId ,    
            userName ,    
            userEmail,     
            orderStatus,     
            paymentMethod  ,   
            paymentStatus   ,  
            orderDate,
            paymentId ,    
            payorId    , 
            instructorId ,    
            instructorName,     
            courseImage    , 
            courseTitle    ,
            courseId,
            coursePricing  ,    
        } = req.body;

        const create_payment_json = {
            intent: "sale",
            payer: {
                payment_method: "paypal",
            },
            redirect_urls: {
                // MUST be actual URLs, not IDs!
                return_url: `${process.env.CLIENT_URL}/payment-return`, 
                cancel_url: `${process.env.CLIENT_URL}/payment-cancel`,
            },
            // Transactions MUST be an array []
            transactions: [
                {
                    item_list: {
                        items: [
                            {
                                name: courseTitle,
                                sku: courseId,
                                price: parseFloat(coursePricing).toFixed(2), // Ensure string "0.00"
                                currency: "USD",
                                quantity: 1,
                            },
                        ],
                    },
                    amount: {
                        currency: "USD",
                        total: parseFloat(coursePricing).toFixed(2), // Must match items total
                    },
                    description: courseTitle,
                },
            ],
        };

        paypal.payment.create(create_payment_json, async (error , paymentInfo) =>{
            if(error){
                console.log(error);
                return res.status(500).json({
                    success : false,
                    message : "Error while creating paypal payment"
                })
            }else{
                const newlyCreatedCourseOrder = new Order({
                    userId ,    
                    userName ,    
                    userEmail,     
                    orderStatus,     
                    paymentMethod  ,   
                    paymentStatus   ,  
                    orderDate,
                    paymentId ,    
                    payorId    , 
                    instructorId ,    
                    instructorName,     
                    courseImage    , 
                    courseTitle    ,
                    courseId,
                    coursePricing  ,
                });
                await newlyCreatedCourseOrder.save();

                const approveUrl = paymentInfo.links.find((link)=>{
                    return link.rel === "approval_url";
                }).href;

                res.status(201).json({
                    success : true,
                    data : {
                        approveUrl,
                        orderId : newlyCreatedCourseOrder._id
                    }
                })
            }
        })

    } catch (error) {
        console.log(error);
        res.status(500).json({
        success: false,
        message: "Some error occured!",
        });
    }
}


const capturePaymentAndFinalizeOrder = async (req,res) =>{
    try {
        const {paymentId,payerId,orderId} = req.body;
        let order = await Order.findById(orderId);
        if(!order){
            return res.status(404).json({
                success : false,
                message : "Order can not be found"
            })
        }

        order.paymentStatus = "paid",
        order.orderStatus = "confirmed",
        order.paymentId = paymentId,
        order.payerId = payerId,

        await order.save();

        //update out student course model
        const studentCourses = await StudentCourses.findOne({
            userId: order.userId,
        });


        if (studentCourses) {
            studentCourses.courses.push({
                courseId: order.courseId,
                title: order.courseTitle,
                instructorId: order.instructorId,
                instructorName: order.instructorName,
                dateOfPurchase: order.orderDate,
                courseImage: order.courseImage,
            });

            await studentCourses.save();
        } else {
            const newStudentCourses = new StudentCourses({
                userId: order.userId,
                courses: [
                {
                    courseId: order.courseId,
                    title: order.courseTitle,
                    instructorId: order.instructorId,
                    instructorName: order.instructorName,
                    dateOfPurchase: order.orderDate,
                    courseImage: order.courseImage,
                },
                ],
            });

        await newStudentCourses.save();
        }

        await Course.findByIdAndUpdate(order.courseId, {
        $addToSet: {
            students: {
            studentId: order.userId,
            studentName: order.userName,
            studentEmail: order.userEmail,
            paidAmount: order.coursePricing,
            },
        },
        });

        res.status(200).json({
        success: true,
        message: "Order confirmed",
        data: order,
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
        success: false,
        message: "Some error occured!",
        });
    }
}


module.exports = {capturePaymentAndFinalizeOrder,createOrder}