/** Chanjuz Raw Material Investment - Google Drive + email PDF bridge.
 * Deploy as a Web App: Execute as ME; Who has access: Anyone.
 * First deployment/authorization requires the owner's Google account approval.
 */
// IMPORTANT: Replace this placeholder with a long private token, then enter the same token in the app.
var CHANJUZ_SHARED_TOKEN = '8f4b2e9c7d1a6035f8e2c4b9a7d0136e5c8a2f4b9d1e7063a8c5e2b4d9f1073a';
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    if (!CHANJUZ_SHARED_TOKEN || CHANJUZ_SHARED_TOKEN.indexOf('REPLACE_') === 0 || data.token !== CHANJUZ_SHARED_TOKEN) throw new Error('Unauthorized integration request. Configure the shared token first.');
    if (!data.base64 || !data.filename || !data.action) throw new Error('Missing action, filename or PDF content.');
    var bytes = Utilities.base64Decode(data.base64);
    var blob = Utilities.newBlob(bytes, data.mimeType || 'application/pdf', data.filename);
    var file;
    if (data.action === 'drive') {
      var folder = getOrCreateFolder_('Chanjuz Raw Material Investment Records');
      file = folder.createFile(blob);
      file.setDescription('Chanjuz ' + (data.recordType || 'record') + ' ' + (data.recordId || ''));
      return json_({success:true, fileId:file.getId(), fileUrl:file.getUrl(), message:'Uploaded to Drive'});
    }
    if (data.action === 'email') {
      var recipient = data.recipient || 'cnjuguna253@gmail.com';
      GmailApp.sendEmail(recipient, data.subject || 'Chanjuz Business Record',
        'Attached is the PDF record generated from Chanjuz Raw Material Investment.\nRecord type: ' + (data.recordType || '') + '\nReference: ' + (data.recordId || ''),
        {attachments:[blob], name:'Chanjuz Raw Material Investment'});
      return json_({success:true, message:'PDF emailed to ' + recipient});
    }
    throw new Error('Unsupported action.');
  } catch (err) {
    return json_({success:false, message:String(err)});
  }
}
function getOrCreateFolder_(folderName) {
  var folders = DriveApp.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
