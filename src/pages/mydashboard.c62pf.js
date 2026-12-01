// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { local } from "wix-storage";
import wixWindow from "wix-window";
import { login, therole, assignRole } from "backend/roles-login.web";
import wixData from "wix-data";
import { authentication, currentMember } from "wix-members-frontend";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
$w.onReady(function () {
    var member = wixLocationFrontend.query
    let routerData = wixWindowFrontend.getRouterData()
    console.log("Route data:",routerData)
    
    lenden(routerData)
	async function lenden(routerData){
        let result=await wixData.query("BusinessAccounts").eq("email",routerData.name.trim())
        .or(wixData.query("BusinessAccounts").eq("email",routerData.name.toUpperCase().trim())).limit(1).find()
        console.log("Biz result:",result.items[0])
        wixLocationFrontend.to("/onlybiz/"+result.items[0].bizname)
    }

});