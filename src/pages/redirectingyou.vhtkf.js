// Velo API Reference: https://www.wix.com/velo/reference/api-overview/introduction
import { local } from "wix-storage";
import wixWindow from "wix-window";
import { login, therole, assignRole } from "backend/roles-login.web";

import { authentication, currentMember } from "wix-members-frontend";
import wixWindowFrontend from "wix-window-frontend";
import wixLocationFrontend from "wix-location-frontend";
$w.onReady(function () {
   //Either Rider Or Biz Name
    let query = wixLocationFrontend.query;
    console.log("Routed:"+query.links);
	if(query.links!=""&&query.links.includes("http")==true){
         wixLocationFrontend.to(query.links)
	}else{
		 wixLocationFrontend.to("https://"+query.links)
	}

	async function updateSiteVisitCount(){
		
	} 
    

	// Write your Javascript code here using the Velo framework API

	// Print hello world:
	// console.log("Hello world!");

	// Call functions on page elements, e.g.:
	// $w("#button1").label = "Click me!";

	// Click "Run", or Preview your site, to execute your code

});