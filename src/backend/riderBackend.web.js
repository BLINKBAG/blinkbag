import { Permissions, webMethod } from "wix-web-module";
import { submissions } from "wix-forms.v2";
import wixData from "wix-data";

import { elevate } from "wix-auth";

/*
Sample submissionId value: "f8281b62-1b2f-45bf-ba7d-f041d7653d2d"
*/

export const deleteRiderForm = webMethod(
  Permissions.Anyone,
  async (submissionId) => {
    try {
      const elevatedDeleteSubmission = elevate(submissions.deleteSubmission);
      const deletedSubmission = await elevatedDeleteSubmission(submissionId);
      console.log("Success! Submission is deleted");
      return deletedSubmission;
    } catch (error) {
      console.error(error);
      // Handle the error
    }
  },
);

/* Promise resolves to void */


export const riderFormData = webMethod(
    Permissions.Admin,
    async (subId) => {
        try {
            const elevatedGetSubmission = elevate(submissions.getSubmission);
            const submission = await elevatedGetSubmission(subId.trim());
            console.log(submission);
            return submission;
        } catch (error) {
            console.error(error);
            // Handle the error
        }
    }
);

//Create Submission
export  const myCreateSubmission = webMethod(
    Permissions.Anyone,
    async (submission) => {

        console.log("Submissions Rider:",submission)
        try {
            const createdSubmission = await submissions.createSubmission(
                submission,

            );
            console.log("Success! Created submission:", createdSubmission);
            return createdSubmission;
        } catch (error) {
            console.error(error);
            return error
            // Handle the error
        }
    })
export const mediaUrl = webMethod(
    Permissions.Anyone,
    async (formId, filename, mimeType) => {
        try {
            const elevatedGetMediaUploadUrl = elevate(submissions.getMediaUploadUrl);
            const uploadUrl = await elevatedGetMediaUploadUrl(
                formId,
                filename,
                mimeType,
            );
            return uploadUrl;
        } catch (error) {
            console.error(error);
            // Handle the error
        }
    },
);