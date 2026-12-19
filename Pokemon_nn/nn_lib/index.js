var currentPage = 'page1'
let nn;
let results = [];
let testResults = [];
let hyperparameters;
let startWeights;
let input_nodes = 16
let hidden_nodes = 20
let output_nodes = 1






function  setup() {
   
   cleanData()
   
   shuffleData()
   sets = splitData(data);
   
   console.log("Sets:", sets);
   console.log("TrainingSet:", sets.TrainingSet);
   normalizedTrainingSet = normalizeData(sets.TrainingSet, sets.ValidationSet, sets.TestSet)
   console.log("TrainingSet:", sets.TrainingSet.length);
   console.log("v:", sets.ValidationSet.length);
   console.log("Test:", sets.TestSet.length);
   
   console.log(
      "Samlet antal:",
      sets.TrainingSet.length +
      sets.ValidationSet.length +
      sets.TestSet.length
   );
   
   nn = new NeuralNetwork(input_nodes,hidden_nodes,output_nodes);
   console.log("Weights IH:", nn.weights_ih);
   console.log("Weights HO:", nn.weights_ho);
   console.log("Bias H:", nn.bias_h);
   console.log("Bias O:", nn.bias_o);

   startWeights = {
      weights_ih: nn.weights_ih.data.map(row => [...row]),
      weights_ho: nn.weights_ho.data.map(row => [...row]),
      bias_h: nn.bias_h.data.map(row => [...row]),
      bias_o: nn.bias_o.data.map(row => [...row])
   }

   let epochs = 20;
   hyperparameters = {
       input_nodes,
       hidden_nodes,
       output_nodes,
      learningRate: nn.learning_rate,
      epochs,
      featV,
      minMaxValues
   };

   for (let epoch = 1; epoch <= epochs; epoch++){
      for(let sample of normalizedTrainingSet){
         let inputs = sample.inputFirst.concat(sample.inputSecond);

         nn.train(inputs, [sample.targetV]);

      }
      
      let training = evaluateNetwork(normalizedTrainingSet,nn)
      let validation = evaluateNetwork(sets.ValidationSet,nn)
      
      saveResults(epoch, training.accuracy,validation.accuracy)
      console.log("Epoch",epoch)
      console.log("Training accuracy:", training.accuracy);
      console.log("Validation accuracy:", validation.accuracy);
      
   }

   // Test efter træning
   let sample = normalizedTrainingSet[0];
   let inputs = sample.inputFirst.concat(sample.inputSecond);

   
      console.log("Input:", inputs);
      console.log("Target:", sample.targetV);
      console.log("Prediction:", nn.feedforward(inputs));
   
}



