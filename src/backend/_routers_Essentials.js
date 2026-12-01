//Read Our Wix Router API here  http://wix.to/94BuAAs/wix-router.html 

import { ok, notFound, WixRouterSitemapEntry } from "wix-router";

import { authentication, currentMember } from "wix-members-backend";
import wixData from "wix-data";
import { contacts } from "wix-crm-backend";
import { signupnow, justApproveByEmail } from "backend/signup.web"

import { members } from "wix-members.v2";
export function riderredirect_Router(request) {

    // Get item name from URL request

    const name = { name: request.path[0] }
    const query = request.query
    console.log(query)
    console.log(name)
    if (query.yatri == "rider") {
        return ok("RiderRedirect", name, query);
    } else if (query.yatri == "qrrider") {
        return ok("RiderRedirect", name, query);

    }

}
//Code FOR Auto SEO Setup
// export function riderredirect_SiteMap(sitemapRequest) {

//    // Convert the data to site map entries
//    const siteMapEntries = Object.keys(peopleData).map((name)=>{
//                                const data= peopleData[name];
//                                const entry = new WixRouterSitemapEntry(name);
//                                entry.pageName = "QR-redirect-page";		// The name of the page in the Wix editor to render
//                                entry.url = "/QR-redirect/" + name ;			// Relative URL of the page
//                                entry.title = data.title;						// For better SEO - Help Google
//                                return entry;
//                               });

//     // Return the site map entries
//     return siteMapEntries;
// }

export async function mydashboard_Router(request) {
    const member = await currentMember.getMember();
    console.log(member)
    const contactId = member.contactId;
    console.log(contactId)
    const options = {
        suppressAuth: true,
    };

    let contact = await contacts.getContact(contactId, options)
    console.log("CRM:", contact.info.emails[0].email)
    let data = { name: contact.info.emails[0].email }
    let id = { ids: contactId }
    return ok("mydashboard", data, id)

}

export function mydashboard_SiteMap(request) {
    //Add your code for this event here: 
}

export function redirectingyou_Router(request) {
    //Add your code for this event here: 

    const query = request.query
    console.log(query)

    let decodedLink = decodeURIComponent(query.links)
    query.links = decodedLink
    console.log("Decoded:", decodedLink)

    wixData.query("visitortrack").eq("whothefk", query.biz).find().then(async (item) => {
        try {
            let res = item.items[0]
            console.log(res)
            let visits = 0
            if (res.adAnalytics.qrVisits == "-") {
                visits = 1
            } else {
                visits = res.adAnalytics.qrVisits + 2
            }
            let perOrd = res.adAnalytics.perOrderAd
        
            res.adAnalytics = { qrVisits: visits, perOrderAd: perOrd }
            await wixData.update("visitortrack", res)
            console.log("Site Visit Updated!")
        } catch (err) {
            console.log(err)
            console.log("Something is Not Good!")
        }
    })
    return ok("redirectingyou", query);

}

export function redirectingyou_SiteMap(request) {
    //Add your code for this event here: 
}