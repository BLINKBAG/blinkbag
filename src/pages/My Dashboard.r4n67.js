// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { login, therole, assignRole } from "backend/roles-login.web";
import { authentication, currentMember } from "wix-members-frontend";
import wixData from "wix-data";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
import wixLocation from "wix-location";
import { signupnow, justApproveByEmail } from "backend/signup.web";
import { openLightbox } from "wix-window-frontend";
import { subscribe, unsubscribe } from "wix-realtime-frontend";
import { members } from "wix-members.v2";
import { RequestCancellationFunction } from "backend/planpricing.web"
import { orders } from "wix-pricing-plans-frontend";
import { codlokon_run } from "backend/codlokon_fetcher.web";
$w.onReady(function () {
    async function Codlokon() {
        let status = await codlokon_run("SET_SERVER:DEFAULT");
          console.log("Codlokon Server Online Status:",status)
          if(status=="503error"){
            wixLocationFrontend.to("/codlokonblinkbagfallbackidnikkisingh11112274872qwe")
          }
        }
      try {
        Codlokon();
    
        
      } catch (err) {}
    $w("#manageSubscriptiions").hide()
    $w("#routerbtn").onClick((event) => {
        wixLocationFrontend.to("/mydashboard");
    });
    $w("#upgradenow").onClick((event)=>{
        if(orderActive.length!=0){
            wixLocationFrontend.to("/pricing-plans/Latest-Plans?source=active")
    
        }else{
            wixLocationFrontend.to("/pricing-plans/Latest-Plans?source=dashboard")
    
        }
     })
    $w("#closeWindow").onClick(()=>{
        $w("#manageSubscriptiions").hide()
    })
    let orderActive=[]
    $w("#managePlans").onClick((event) => {

        const filter = {
            'orderStatuses': ['ACTIVE']
        }
        const sort = {

            'fieldName': '_createdDate',
            'order': 'ASC'

        }
        let subarr = [];

        orders.listCurrentMemberOrders(filter, sort)
            .then((ordersList) => {
                console.log(ordersList)
                // Map the ordersList to create the subarr array
                subarr = ordersList.map(order => {
                    return {
                        _id: order._id,
                        orderID: order._id,
                        memId: order.buyer.memberId,
                        planName: order.planName,
                        lastPaymentDate: new Date(order.currentCycle.startedDate).toLocaleDateString('en-GB').replace("/", "-").replace("/", "-"), // Ensure this property exists in the order object
                        nextPaymentDate: new Date(order.currentCycle.endedDate).toLocaleDateString('en-GB').replace("/", "-").replace("/", "-"), // Ensure this property exists in the order object
                        realEndDate:order.currentCycle.endedDate,
                        planPrice: order.planPrice // Ensure this property exists in the order object
                    };
                });

                console.log("Prepared subarr for subscribedPlans repeater:", subarr);
                orderActive=subarr
                // Show the repeater and bind the data
                $w("#manageSubscriptiions").show("puff");
                $w("#subscribedPlans").data = subarr; // Assuming #subscribedPlans is the repeater ID
            })
            .catch((error) => {
                console.error("Error fetching member orders:", error);
            });

        $w("#subscribedPlans").onItemReady(($item, itemData) => {
            // Set the text of the repeater elements using the itemData
            //$item("#orderIdText").text = itemData.orderID;
            console.log(itemData)
            $item("#cancelConfirm").hide()
            $item("#subType").text = itemData.planName;
            $item("#lastPayDate").text = itemData.lastPaymentDate;
            $item("#nextPayDate").text = itemData.nextPaymentDate;
            $item("#subPrice").text = "₤ "+itemData.planPrice;
            $item("#cancelPlan").onClick(async () => {
                let endDate=new Date(itemData.realEndDate).toDateString()
                console.log("End date:",endDate)
                $item("#dateUntill").html=`<p>Canceling your Plan Will Unpublish Your Ad \nuntill You Re-Purchase Our Plan
                  Your Plan Will be Still Active Untill\n
                  <strong>${endDate}</strong>\nAfter that you won't be Charged.</p>`
                $item("#cancelConfirm").show("flip")
            });
            $item("#yesCancel").onClick(async()=>{
                const orderId = itemData.orderID;
                console.log("OrderId:", orderId) // Retrieve the orderID from itemData
                if(itemData.planName=='Free Plan'){
                    let req = await RequestCancellationFunction(orderId, "IMMEDIATELY") //IMMEDIATELY FOR IMMI

                    console.log('Order cancellation requested for the next payment date.', req);
                    
                }
                else {
                    let req = await RequestCancellationFunction(orderId, "NEXT_PAYMENT_DATE") //IMMEDIATELY FOR IMMI

                    console.log('Order cancellation requested for the next payment date.', req);
                    
                }
               // Optionally, update the UI to reflect the cancellation
                $item("#cancelPlan").disable();
                $item("#cancelPlan").label = "Cancellation Done !";
                $item("#cancelConfirm").hide("flip")
            })
            $item("#noCancel").onClick(()=>{
                $item("#cancelConfirm").hide("flip")

            })
        });

    });
})