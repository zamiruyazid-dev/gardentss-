// Simple test to check Africa's Talking account status
import AfricasTalking from 'africastalking';

const africastalking = AfricasTalking({
    apiKey: 'atsk_6340e10b98a3cbbd76fb351f39e781746aef907379376ac6ddc92eba22a4e8bd17909539',
    username: 'reponse'
});

async function checkAccount() {
    try {
        // Check if account is sandbox or production
        const application = africastalking.APPLICATION;
        const result = await application.fetchApplicationData();
        
        console.log('📊 Account Status:');
        console.log(JSON.stringify(result, null, 2));
        
        // Try to send SMS
        const sms = africastalking.SMS;
        const smsResult = await sms.send({
            to: ['+250792389510'],
            message: 'Test: Umwana wanyu yakiriye igihano cyo kurwana. - Garden TVET'
        });
        
        console.log('\n📱 SMS Result:');
        console.log(JSON.stringify(smsResult, null, 2));
        
        // Check if it's sandbox
        if (smsResult.SMSMessageData.Recipients.length > 0) {
            const recipient = smsResult.SMSMessageData.Recipients[0];
            if (recipient.status === 'Success' && recipient.cost === 'RWF 20.0000') {
                console.log('\n⚠️  WARNING: This appears to be SANDBOX mode!');
                console.log('💡 SMS shows "Success" but won\'t actually deliver.');
                console.log('🔧 To send real SMS:');
                console.log('   1. Go to https://account.africastalking.com/');
                console.log('   2. Switch to PRODUCTION mode');
                console.log('   3. Add credit to your account');
                console.log('   4. Update API key in .env file');
            }
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

checkAccount();
