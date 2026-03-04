import AfricasTalking from 'africastalking';

// Initialize Africa's Talking - PRODUCTION MODE
const africastalking = AfricasTalking({
    apiKey: 'atsk_6340e10b98a3cbbd76fb351f39e781746aef907379376ac6ddc92eba22a4e8bd17909539',
    username: 'reponse'
});

const sms = africastalking.SMS;

// Send SMS to multiple parents
async function sendFightingSMS() {
    try {
        const result = await sms.send({
            to: ['+250792389510', '+250794348499'],
            message: 'Mwaramutse,\n\nUmwana wanyu yakiriye igihano cyo gutinda kuza muri etude. Conduct score yagabanutse kubera iyi myitwarire mibi.\n\nTurasaba ko muza ku ishuri vuba bishoboka kugira ngo tuganire kuri iki kibazo.\n\nMurakoze,\nGarden TVET School',
            enqueue: true
        });
        
        console.log('✅ SMS SENT TO ALL PARENTS!');
        console.log('Response:', JSON.stringify(result, null, 2));
        
        result.SMSMessageData.Recipients.forEach(recipient => {
            console.log(`\n📱 ${recipient.number}: ${recipient.status}`);
            console.log(`💰 Cost: ${recipient.cost}`);
        });
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

sendFightingSMS();
