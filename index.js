let deck = [];
let playerHand = [];
let dealerHand = [];

//카드 52장 배치
const suits = ["spades", "hearts", "diamonds", "clubs"];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

for(const suit of suits){
    for(const rank of ranks){
        deck.push( { suit, rank } );
    }
}

//카드 셔플
function shuffleDeck(){
    for (let i = deck.length - 1; i > 0; i--){
        let j = Math.floor(Math.random() * (i + 1));
        
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

//카드 return하는 함수
function drawCard(){
    return deck.pop();
}

//게임 준비
shuffleDeck();
playerHand.push(drawCard());
playerHand.push(drawCard());

dealerHand.push(drawCard());
dealerHand.push(drawCard());

//각 카드의 점수
function getCardValue(card){
    if (card.rank === "A"){
        return 11;
    }
    if (card.rank === "J" || card.rank === "Q" || card.rank === "K"){
        return 10;
    }
    return Number(card.rank);
}

//점수계산
function calculateHandValue(hand){
    let total = 0;
    let aceCount = 0;
    //1단계: A를 11로 처리해서 전부 더하기
    for (const card of hand) {
        if(card.rank === "A"){
            total += 11;
            aceCount++;
        }
        else if(card.rank === "J" || card.rank === "Q" || card.rank === "K"){
            total += 10;
        }
        else{
            total += Number(card.rank);
        }
    }

    //2단계: 21넘으면 A를 11->1로 바꾸기
    while (total > 21 && aceCount > 0){
        total -= 10;
        aceCount--;
    }

    return total;
}

//html에서 점수와 카드 javascript로 가져오기
const dealerScoreElement = document.getElementById("dealer-score");
const playerScoreElement = document.getElementById("player-score");

const dealerCardsElement = document.getElementById("dealer-cards");
const playerCardsElement = document.getElementById("player-cards");


//점수 업데이트
function updateScores() {
    let playerScore = calculateHandValue(playerHand);

    let dealerScore = getCardValue(dealerHand[0]);

    playerScoreElement.textContent = playerScore;

    dealerScoreElement.textContent = dealerScore;
}

//카드를 html에다가 보여주기
function renderCards(){
    playerCardsElement.textContent = "";
    dealerCardsElement.textContent = "";

    for(const card of playerHand){
        playerCardsElement.textContent += card.rank + getSuitSymbol(card.suit) + "  ";
    }

    dealerCardsElement.textContent = dealerHand[0].rank + getSuitSymbol(dealerHand[0].suit) + "  ?";
}

function getSuitSymbol(suit){
    if (suit === "spades") return "♠️";
    if (suit === "hearts") return "♥️";
    if (suit === "diamonds") return "♦️";
    if (suit === "clubs") return "♣️";
}

updateScores();
renderCards();


//html버튼을 js와 연결하기
const hitButton = document.getElementById("hit-btn");
const standButton = document.getElementById("stand-btn");
const newgameButton = document.getElementById("new-game-btn");

//Hit 버튼 구현
hitButton.addEventListener("click", function() {
    playerHand.push(drawCard());
    //플레이어 점수 확인 및 업데이트
    playerScore = calculateHandValue(playerHand);
    playerScoreElement.textContent = playerScore;
    if(playerScore > 21){
        hitButton.disabled = true;
        standButton.disabled = true;
        showResult();
    }
    //HTML에 플레이어 덱 업데이트
    const newCard1 = playerHand[playerHand.length - 1];
    playerCardsElement.textContent += newCard1.rank + getSuitSymbol(newCard1.suit) + "  ";

});


//시간차 주는 코드
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function dealerTurn(){
    while(calculateHandValue(dealerHand) < 17){
        dealerHand.push(drawCard());
        renderCards();
        updateScores();

        await sleep(1000);
    }
}


//Stand 버튼 구현(딜러 턴)
standButton.addEventListener("click", async function() {
    //hit버튼 비활성화
    hitButton.disabled = true;
    standButton.disabled = true;
    //딜러 카드 공개
    await sleep(1000);
    dealerCardsElement.textContent = dealerHand[0].rank + getSuitSymbol(dealerHand[0].suit)
        + "  " + dealerHand[1].rank + getSuitSymbol(dealerHand[1].suit) + "  ";

    //딜러 점수 계산
    dealerScore = calculateHandValue(dealerHand);
    dealerScoreElement.textContent = dealerScore;

    //17미만이면 계속 카드 드로우
    while(calculateHandValue(dealerHand) < 17){
        await sleep(1000);
        dealerHand.push(drawCard());
        //HTML에 딜러 스코어 업데이트
        dealerScore = calculateHandValue(dealerHand);
        dealerScoreElement.textContent = dealerScore;
        //HTML에 딜러 덱 업데이트
        const newCard2 = dealerHand[dealerHand.length - 1];
        dealerCardsElement.textContent += newCard2.rank + getSuitSymbol(newCard2.suit) + "  ";
        //1초 딜레이
    }
    await sleep(1000);
    showResult();
    
});

//New Game버튼
newgameButton.addEventListener("click", function(){
    location.reload();
});
 
//블랙잭인지 구분하는 함수
function isBlackjack(hand){
    return hand.length === 2 && calculateHandValue(hand) === 21;
}

//최종 승패 판정
/*
0 -> 플레이어 버스트, 딜러 승
1 -> 딜러 버스트, 플레이어 승
2 -> 무승부
3 -> 플레이어 블랙잭 플레이어 승
4 -> 딜러 블랙잭 딜러 승
5 ->  플레이어 승
6 -> 딜러 승
*/
function decision(){

    playerScore = calculateHandValue(playerHand);
    dealerScore = calculateHandValue(dealerHand);

    if (playerScore > 21){
        return 0;
    }
    else if (dealerScore > 21){
        return 1;
    }
    else if (isBlackjack(dealerHand) && isBlackjack(playerHand)){
        return 2;
    }
    else if (isBlackjack(playerHand)){
        return 3;
    }
    else if (isBlackjack(dealerHand)){
        return 4;
    }
    else if(playerScore === dealerScore){
        return 2;
    }
    else if(playerScore > dealerScore){
        return 5;
    }
    else{
        return 6;
    }
}

//승패 결과를 HTML에 보여주기
const resultElement = document.getElementById("result");

function showResult(){
    
    const winner = decision();
    
    if (winner === 0){
        resultElement.textContent = "Player Bust, Dealer Wins!";
    }
    else if(winner === 1){
        resultElement.textContent = "Dealer Bust, Player Wins!"
    }
    else if(winner === 2){
        resultElement.textContent = "Push!"
    }
    else if(winner === 3){
        resultElement.textContent = "Blackjack! Player Wins!"
    }
    else if(winner === 4){
        resultElement.textContent = "Dealer has a Blackjack!"
    }
    else if(winner === 5){
        resultElement.textContent = "Player Wins!"
    }
    else{
        resultElement.textContent = "Dealer Wins!"
    }
}