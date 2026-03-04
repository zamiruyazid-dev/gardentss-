import AfricasTalking from 'africastalking';

// Initialize Africa's Talking
const africastalking = AfricasTalking({
    apiKey: 'atsk_6340e10b98a3cbbd76fb351f39e781746aef907379376ac6ddc92eba22a4e8bd17909539',
    username: 'reponse'
});

const sms = africastalking.SMS;

// Send SMS
async function sendFightingSMS() {
    try {
        const result = await sms.send({
            to: ['+250792389510'],
            message: 'Mwaramutse,\n\nUmwana wanyu yakiriye igihano cyo kurwana ku ishuri. Conduct score yagabanutse kubera iyi myitwarire mibi.\n\nTwifuza ko muzamufasha kumva akamaro ko kwigira neza no kubahiriza amategeko y\'ishuri.\n\nMurakoze,\nGarden TVET School',
            from: 'Grden tvetschool'
        });
        
        console.log('✅ SMS sent successfully!');
        console.log('Response:', JSON.stringify(result, null, 2));
    } catch (error) {
        console.error('❌ Error sending SMS:', error.message);
    }
}

sendFightingSMS();
