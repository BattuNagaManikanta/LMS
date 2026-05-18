import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { captureAndFinalizePaymentService } from "@/services";
import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

function PaypalPaymentReturnPage(){
    
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const paymentId = params.get('paymentId');
    const payerId = params.get('PayerID');

    const calledOnce = useRef(false);
    

    useEffect(()=>{ 

        if (calledOnce.current) return;

        if(paymentId && payerId){
            async function capturePayment() {
                calledOnce.current = true;
                const currentOrderId = JSON.parse(sessionStorage.getItem('currentOrderId'));
                const response = await captureAndFinalizePaymentService(paymentId,payerId,currentOrderId);
                if(response?.success){
                    sessionStorage.removeItem('currentOrderId');
                    window.location.href = '/student-courses';
                }
            }
            capturePayment();
        }
    },[])
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    Processing payment.... Please wait
                </CardTitle>
            </CardHeader>
        </Card>
    )
}


export default PaypalPaymentReturnPage