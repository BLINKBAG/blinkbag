import { currentMember } from "wix-members-backend";
import { Permissions, webMethod } from "wix-web-module";
import { authentication } from "wix-members.v2";


import { roles } from "wix-groups-backend";
import { elevate } from "wix-auth";
import { authorization } from "wix-members-backend";

const elevatedLogin = elevate(authentication.login);
export const therole = webMethod(Permissions.Anyone, () => {
  return currentMember
    .getRoles()
    .then((roles) => {
      return roles;
    })
    .catch((error) => {
      console.log(error);
    });
});

export const assignRole = webMethod(Permissions.Anyone, (roleId,memberId) => {
 
  const options = {
    suppressAuth: false,
  };

  return authorization
    .assignRole(roleId, memberId, options)
    .then(() => {
      console.log("Role assigned to member");
    })
    .catch((error) => {
      console.error(error);
    });
});

// import { elevate } from "wix-auth";

// const elevatedLogin = elevate(authentication.login);
const elevatedApprove = elevate(authentication.approve);

export const approve = webMethod(Permissions.Anyone, async (options) => {
  try {
    const result = await elevatedApprove(options);
    return result;
  } catch (error) {
    console.error(error);
    // Handle the error
  }
});
export const login = webMethod(
  Permissions.Anyone,
  async (email, password) => {
    try {
      // let token=await approve(email)
      // console.log(token)
      const result = await elevatedLogin(email, password);
      
      console.log(result)
      return result;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);
